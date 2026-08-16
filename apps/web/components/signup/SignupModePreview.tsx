'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { cn } from '@/lib/cn';
import { ACCENT_CLASSES, SIGNUP_MODES } from './signup-modes';
import { useSignupMode } from './SignupModeProvider';

interface SignupModePreviewProps {
  className?: string;
}

/**
 * Cinematic active-mode preview for the `/signup` gateway.
 *
 * Reads `activeMode` from `<SignupModeProvider>` so the preview and
 * the selectors stay in sync without prop-drilling. All four mode
 * images render simultaneously and crossfade via opacity — no
 * remount, no layout shift, and switches feel instant after first
 * paint.
 *
 * # Composition
 *
 *   ┌──────────────────────────────────────────────────────────┐
 *   │                                                          │
 *   │                    image (active)                        │
 *   │                                                          │
 *   │  ─── (accent rail)                                       │
 *   │  EYEBROW (ivory, high contrast)                          │
 *   │                                                          │
 *   │  Title                                                   │
 *   │  One-line body...                                        │
 *   │                                                          │
 *   │  Continue →            ← quiet inline affordance         │
 *   └──────────────────────────────────────────────────────────┘
 *
 * # Click target
 *
 * The whole preview is wrapped in `<Link>` to the active mode's
 * route. There is no nested button or pill — the role cards above
 * are the primary CTA surface, and this card is a supporting "open"
 * affordance that happens to fill the whole card's hit area.
 *
 * The previous pass shipped a large white CTA pill at the bottom of
 * this card on mobile. That pill read as a second hero and
 * competed with the four role cards (which are the actual choice).
 * It has been replaced by a quiet "Continue" affordance — text +
 * arrow, no surface, no chip — so the role cards win the visual
 * hierarchy and this card supports the selection instead of
 * fighting it.
 *
 * # Readability
 *
 * Two cinematic gradients are stacked:
 *
 *   1. Bottom-up (`from-black/90 → transparent`) — anchors text and
 *      ensures the title/body always sit on dark pixels.
 *   2. Left-to-right (`from-black/55 → transparent`) — guarantees
 *      the bottom-left corner (where text lives) is the darkest
 *      region of the frame, regardless of image content.
 *
 * The eyebrow uses warm ivory (`text-paper`) instead of accent
 * color. Accent color lives in the rail to the left of it. This
 * keeps the small caption legible against any underlying imagery.
 */
export function SignupModePreview({ className }: SignupModePreviewProps) {
  const { activeMode } = useSignupMode();
  const active = SIGNUP_MODES.find((m) => m.id === activeMode) ?? SIGNUP_MODES[0];
  const a = ACCENT_CLASSES[active.accent];

  return (
    <Link
      href={active.href}
      aria-label={active.cta}
      className={cn(
        'group relative block overflow-hidden rounded-card',
        // Aspect ratio only kicks in when no external sizing is applied.
        // On mobile the wrapper makes this a flex-1 item (filling
        // remaining viewport height), so aspect-auto + min-h-0 are
        // passed via className. On desktop, h-full fills the grid row.
        'aspect-[16/10] sm:aspect-[16/9]',
        // Subtle border + soft shadow so the preview reads as a
        // discrete editorial object, not a background wash.
        'border border-border/50',
        'shadow-[0_6px_32px_rgba(0,0,0,0.18)] dark:shadow-[0_12px_56px_rgba(0,0,0,0.42)]',
        // Mobile tap feedback — the card is the secondary CTA on
        // mobile (sticky bar is primary), so users should still get
        // a clear "I tapped that" signal. Slight inward press +
        // shadow contraction.
        'transition-all duration-150 ease-out',
        'active:scale-[0.995] active:shadow-[0_4px_22px_rgba(0,0,0,0.16)]',
        'dark:active:shadow-[0_8px_36px_rgba(0,0,0,0.40)]',
        // Focus ring per accent.
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        a.ring,
        className,
      )}
    >
      {/* Stacked image stack — crossfade via opacity. */}
      {SIGNUP_MODES.map((mode, index) => {
        const isActive = mode.id === activeMode;
        return (
          <Image
            key={mode.id}
            src={mode.imageSrc}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 95vw"
            priority={index === 0}
            className={cn(
              'absolute inset-0 object-cover',
              // Static crop hides white edge artifacts in source assets.
              'scale-[1.04]',
              'motion-safe:transition-opacity motion-safe:duration-[600ms] motion-safe:ease-out',
              isActive ? 'opacity-100' : 'opacity-0',
            )}
          />
        );
      })}

      {/*
       * Cinematic ink gradient — bottom-up. Stronger than before so
       * eyebrow + title + body always sit on dark pixels.
       */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
      />

      {/*
       * Left-to-right reinforcement. Guarantees the bottom-left
       * corner is always the darkest region of the frame regardless
       * of the underlying image. Without this, eyebrow text reading
       * over a bright/high-detail image patch becomes unreadable.
       */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent"
      />

      {/* Text overlay — bottom-left, anchored on the gradient corner. */}
      <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 lg:p-10">
        {/*
         * Eyebrow row — accent rail (color signal) + ivory text
         * (legibility). The accent color does not appear in the
         * letters themselves, which means the small caption remains
         * readable on any underlying imagery.
         */}
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className={cn('h-[3px] w-9 rounded-full sm:w-12', a.bg)}
          />
          <p className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.22em] text-paper sm:text-[0.75rem]">
            {active.eyebrow}
          </p>
        </div>

        <h2 className="mt-2.5 font-semibold text-[1.5rem] leading-[1.05] text-paper sm:mt-3 sm:text-[2rem] lg:text-[2.25rem]">
          {active.title}
        </h2>

        <p className="mt-1.5 max-w-md text-[0.8125rem] leading-snug text-paper/85 sm:mt-2 sm:text-[0.9375rem] lg:text-base">
          {active.body}
        </p>

        {/*
         * Continue affordance — desktop only.
         *
         * On mobile the sticky `MobileContinueBar` is the primary
         * CTA, so this inline affordance is hidden to stop two
         * "Continue"s from competing in the same viewport. On
         * desktop there is no sticky bar (the four role cards in
         * the right column ARE the navigation surface), so this
         * inline pairing serves as a quiet visual hint that the
         * cinematic card is itself clickable — useful for users
         * who arrive at the page and don't immediately notice the
         * link affordance.
         *
         * It is purely decorative; the parent `<Link>` already
         * carries an `aria-label` describing the full action.
         */}
        <div
          aria-hidden
          className="mt-4 hidden items-center gap-2 lg:flex"
        >
          <span className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-paper/90 transition-colors duration-200 group-hover:text-paper group-focus-visible:text-paper">
            Continue
          </span>
          <ArrowRight
            size={14}
            strokeWidth={2}
            className="text-paper/85 transition-transform duration-300 ease-out group-hover:text-paper group-focus-visible:text-paper motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
          />
        </div>
      </div>
    </Link>
  );
}
