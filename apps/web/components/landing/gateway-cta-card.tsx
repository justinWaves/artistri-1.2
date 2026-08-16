import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { cn } from '@/lib/cn';

interface GatewayCtaCardProps {
  href: string;
  /** Small uppercase mono eyebrow (e.g. "CREATE ACCOUNT"). */
  eyebrow: string;
  /** Sentence-case action statement. */
  title: string;
  /**
   * Optional one-line trailing meta (e.g. "Collector · Creator · Curator · Venue").
   * Keep short — omit if it clutters the CTA.
   */
  meta?: string;
  className?: string;
}

/**
 * Secondary gateway button-card.
 *
 * Anatomy:
 *
 *   ┌──────────────────────────────────────┐
 *   │  [Internal soft orb glow]            │
 *   │  CREATE ACCOUNT            [  ↗  ]  │
 *   │  Choose your path on Artistrí.       │
 *   └──────────────────────────────────────┘
 *
 * # Design intent
 *
 * Sits below the primary `Sign in` action and must feel like a real
 * CTA — not a form field, not a simple link, not a passive card.
 *
 * Key choices:
 *
 *   - **Elevated surface.** Slightly warmer / more opaque than the
 *     surrounding panel so the card physically "sits on" the page.
 *   - **Internal orb glow.** Two soft radial orbs (coral lower-left,
 *     mint upper-right) drift slowly beneath the surface via the
 *     `gateway-orb-drift` keyframe (9 s alternate). The `.orb-rest`
 *     layer sits at `opacity-50` at rest and fades out on hover;
 *     the `.orb-hover` layer starts at `opacity-0` and fades in.
 *     This avoids the inline-style / Tailwind opacity conflict.
 *   - **Glass sheen.** A slow paper-tinted highlight drifts
 *     diagonally across the card every ~10 s, layered above the
 *     orbs. Reads as "premium glass catching light" — a quiet
 *     cue that pulls the eye toward the CTA without competing
 *     with the orb warmth. See `.glass-sheen` in `globals.css`.
 *   - **Arrow chip.** The arrow sits inside a small rounded square
 *     capsule that lifts on hover, signalling directionality.
 *   - **No animated top border.** Motion lives INSIDE the card.
 *   - **Dual orb colour.** Coral/ember leads (brand identity), mint
 *     is a secondary cool counter-point — echoing the wordmark
 *     gradient without replicating it.
 *
 * # Reduced motion
 *
 * The CSS `@keyframes gateway-orb-drift` is suppressed via
 * `@media (prefers-reduced-motion: reduce)` in globals.css.
 * The orb layers still render at their resting opacity, so the
 * card retains its tonal warmth with no movement.
 */
export function GatewayCtaCard({
  href,
  eyebrow,
  title,
  meta,
  className,
}: GatewayCtaCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        'group relative isolate flex cursor-pointer items-center justify-between gap-4',
        'overflow-hidden rounded-xl',
        'px-5 py-4',
        // Elevated surface — warmer + more opaque than the surrounding panel.
        // The card is a true gateway action, not a tile in a list, so its
        // surface ships at the strongest legal opacity in light mode while
        // the dark-mode variant keeps its glass character.
        'bg-card border border-border',
        'dark:bg-[rgba(255,253,249,0.055)] dark:border-[rgba(255,253,249,0.12)]',
        // Resting shadow + premium hover treatment.
        //
        // The hover state now layers two effects via a single shadow
        // declaration: an ember halo on the lower-left edge and a mint
        // halo on the upper-right edge. Together they read as the same
        // four-orb brand language the wordmark uses, applied to the
        // CTA's perimeter rather than its interior. We use a custom
        // shadow string (rather than the named `shadow-glow-ember`
        // token) because we want both warm and cool hues at once.
        'transition-all duration-300 ease-editorial',
        'shadow-[0_2px_10px_-4px_rgba(10,9,13,0.10)] dark:shadow-[0_4px_18px_-8px_rgba(10,9,13,0.55)]',
        'motion-safe:hover:-translate-y-px',
        'hover:border-ember/55 hover:shadow-[0_20px_50px_-22px_hsl(var(--ember)/0.45),0_18px_48px_-22px_hsl(var(--mint)/0.32)]',
        'dark:hover:border-ember/40 dark:hover:bg-[rgba(255,253,249,0.09)]',
        // Focus ring + lift mirrors hover so keyboard users see the
        // same activation language as pointer users.
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember/55 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'motion-safe:focus-visible:-translate-y-px',
        'focus-visible:border-ember/55 focus-visible:shadow-[0_20px_50px_-22px_hsl(var(--ember)/0.45),0_18px_48px_-22px_hsl(var(--mint)/0.32)]',
        // Press feedback — the gentle compression makes the card feel
        // physical without slipping into juvenile bounce.
        'active:translate-y-[1px] active:shadow-[0_8px_24px_-12px_rgba(10,9,13,0.30)]',
        className,
      )}
    >
      {/*
        Resting orb layer — visible at rest, fades when hover layer appears.
        Uses `animate-gateway-orb` from @layer utilities in globals.css
        which animates `background-position` on the element.

        This span has Tailwind opacity classes (not inline style) so
        `group-hover:opacity-0` can correctly override `opacity-50`.
      */}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 opacity-50',
          'animate-gateway-orb',
          'transition-opacity duration-500',
          'group-hover:opacity-0 group-focus-visible:opacity-0',
          'gateway-cta-orb-rest',
        )}
      />

      {/*
        Hover orb layer — hidden at rest, revealed on hover/focus.
        Deeper coral + stronger mint for the activated feel.
      */}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 opacity-0',
          'transition-opacity duration-500',
          'group-hover:opacity-100 group-focus-visible:opacity-100',
          'gateway-cta-orb-hover',
        )}
      />

      {/*
        Glass sheen — slow paper-tinted highlight drifts diagonally
        across the card every ~10 s. Layered ABOVE the orb glows
        (so it reads as "light catching the surface" sitting on top
        of the warm ambient orbs) and BELOW the text/arrow content
        (so it never washes out the legibility of the CTA copy).
        `motion-safe:` gates the animation; `.glass-sheen` itself
        also no-ops via @media in globals.css for defense-in-depth.
      */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/4 motion-safe:glass-sheen"
      />

      {/* Text block */}
      <span className="relative flex min-w-0 flex-col gap-1">
        <span
          className={cn(
            'font-mono text-[0.625rem] uppercase tracking-[0.22em] text-muted-foreground',
            'transition-colors duration-300',
            'group-hover:text-ember group-focus-visible:text-ember',
          )}
        >
          {eyebrow}
        </span>
        <span className="text-[0.9375rem] font-[450] leading-snug text-foreground">
          {title}
        </span>
        {meta ? (
          <span className="mt-0.5 font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-muted-foreground/75">
            {meta}
          </span>
        ) : null}
      </span>

      {/*
        Arrow chip — rounded-square capsule to the right of the text.
        The chip is the directional cue; its motion is intentionally
        small (2 px) so the page reads as fluid rather than gimmicky.
        Hover border picks up ember tint to tie the chip to the
        card's overall activation state, and the inner fill warms
        slightly so the chip feels like it's been "switched on"
        rather than just outlined.
      */}
      <span
        aria-hidden
        className={cn(
          'relative shrink-0 inline-flex items-center justify-center',
          'h-10 w-10 rounded-[10px]',
          'bg-background/60 dark:bg-[rgba(255,253,249,0.07)]',
          'border border-border/55 dark:border-[rgba(255,253,249,0.13)]',
          'text-muted-foreground',
          'transition-all duration-300 ease-editorial',
          // Hover: ember tint, warmer fill, lifted chip.
          'group-hover:border-ember/55 group-hover:bg-ember/[0.08] group-hover:text-ember',
          'group-focus-visible:border-ember/55 group-focus-visible:bg-ember/[0.08] group-focus-visible:text-ember',
          'motion-safe:group-hover:-translate-y-px',
          'motion-safe:group-focus-visible:-translate-y-px',
        )}
      >
        <ArrowUpRight
          size={16}
          strokeWidth={1.75}
          className={cn(
            'transition-transform duration-300 ease-editorial',
            // Smaller, more deliberate 2 px shift (was 0.5 = 2 px each
            // axis but combined was reading larger than intended).
            'motion-safe:group-hover:-translate-y-[2px] motion-safe:group-hover:translate-x-[2px]',
            'motion-safe:group-focus-visible:-translate-y-[2px] motion-safe:group-focus-visible:translate-x-[2px]',
          )}
        />
      </span>
    </Link>
  );
}
