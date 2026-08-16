'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { cn } from '@/lib/cn';
import { ACCENT_CLASSES, SIGNUP_MODES } from './signup-modes';
import { useSignupMode } from './SignupModeProvider';

interface MobileContinueBarProps {
  className?: string;
}

/**
 * Sticky bottom CTA bar for the `/signup` gateway — mobile only.
 *
 * # Why this exists
 *
 * On mobile the four role cards are selection controls (tap updates
 * `activeMode`), not navigation links. That left the only path
 * forward as a small "Continue →" affordance inside the cinematic
 * image card, which read as decoration — users couldn't tell what
 * to tap next. This bar makes the next step unambiguous: after
 * selecting a role, the bar reads "Continue as Creator →" and routes
 * to the selected role's destination.
 *
 * # Layout strategy
 *
 *   <div class="min-h-dvh flex flex-col">
 *     <main flex-1 />          ← page content, naturally grows
 *     <MobileContinueBar />    ← sits in flow, sticky to viewport bottom
 *     <PublicFooter />         ← below the bar in flow
 *   </div>
 *
 * Placed as a sibling between the main column and the footer.
 * `sticky bottom-0` keeps it pinned to the viewport bottom while the
 * user scrolls; when the user reaches the page bottom the footer
 * scrolls into view and the bar settles naturally above it. No
 * `position: fixed` math, no overlap with footer controls.
 *
 * # Liquid-glass treatment
 *
 * Two structural rules:
 *
 *   1. The OUTER wrapper has NO background, NO border, and NO
 *      backdrop blur. It is invisible — the page gradient passes
 *      through it cleanly. Previously this wrapper carried a
 *      `bg-background/85 border-t` strip which created a hard
 *      horizontal break across the page; that's gone.
 *
 *   2. The INNER pill is the only visual object. It's a true
 *      floating liquid-glass surface: warm-cream pearl base
 *      (`bg-paper/90` in both modes — `--paper` is intentionally
 *      defined as a warm cream in dark mode for paper-on-dark
 *      callouts, so this works without per-theme overrides),
 *      backdrop-blur for the frosted-glass refraction, a hairline
 *      border, a soft inner top highlight, a soft drop shadow,
 *      and the canonical `.glass-sheen` slow specular sweep.
 *
 * The text is always `text-night-surface` (a fixed deep ink across
 * both themes) so the cream pill stays high-contrast in dark mode
 * — the spec explicitly forbids a flat black button there.
 *
 * # Role accent
 *
 * The selected-role accent is expressed in two restrained places:
 *
 *   - A thin accent-colored hairline glow at the bottom inner edge
 *     of the pill — the "accent sheen on the edge" replacing the
 *     earlier role-coloured dot (which read as a status indicator).
 *   - The focus-visible ring colour.
 *
 * Both swap when the user picks a different role, but neither
 * dominates the visual.
 *
 * # Motion
 *
 * - `.glass-sheen` runs a 10s slow specular sweep across the pill.
 *   Its `@media (prefers-reduced-motion: reduce)` guard in
 *   `globals.css` no-ops the animation; defense-in-depth via the
 *   `motion-safe:` Tailwind prefix on the consumer side as well.
 * - The arrow `translate-x` on hover/focus is `motion-safe:`-gated.
 * - The `active:` tap state uses a 1px nudge plus shadow contract;
 *   instant transforms are not gated since they are tap feedback,
 *   not continuous motion.
 *
 * # Safe-area
 *
 * `pb-[max(0.75rem,env(safe-area-inset-bottom))]` ensures the bar
 * sits above the iOS home indicator without leaving a giant gap on
 * devices without one.
 */
export function MobileContinueBar({ className }: MobileContinueBarProps) {
  const { activeMode } = useSignupMode();
  const active = SIGNUP_MODES.find((m) => m.id === activeMode) ?? SIGNUP_MODES[0];
  const a = ACCENT_CLASSES[active.accent];

  return (
    <div
      className={cn(
        // Sticky-in-flow positioning only. NO background, NO border,
        // NO blur on the wrapper — the page must read continuously
        // through it.
        'sticky bottom-0 z-30 lg:hidden',
        'px-5 pt-3 sm:px-6 sm:pt-4',
        'pb-[max(0.75rem,env(safe-area-inset-bottom))]',
        className,
      )}
    >
      <Link
        href={active.href}
        prefetch
        aria-label={active.cta}
        className={cn(
          // Geometry — full width, thumb-friendly height, generous
          // radius for a true pill feel.
          'group relative isolate flex w-full items-center justify-center gap-3',
          'min-h-[60px] rounded-[20px] px-6',
          // Inner content needs to clip to the pill so the glass
          // sheen, top highlight and accent edge all stay within
          // the curved rectangle.
          'overflow-hidden',
          // Surface — warm-cream pearl glass.
          // `--paper` is `40 50% 98%` in light and `40 30% 92%` in
          // dark, so `bg-paper/90` lands on a warm cream tone in
          // both modes (a flat black button in dark is explicitly
          // off-spec). The backdrop-blur + saturate combo is what
          // gives it the "liquid glass" feel.
          'bg-paper/90 backdrop-blur-xl backdrop-saturate-150',
          'dark:bg-paper/92',
          // Hairline border — warm ink in both modes.
          'border border-[rgba(10,9,13,0.10)] dark:border-[rgba(10,9,13,0.22)]',
          // Soft drop shadow — depth without colour. Accent identity
          // lives in the inner edge sheen and the focus ring.
          'shadow-[0_10px_36px_rgba(0,0,0,0.16),0_2px_6px_rgba(0,0,0,0.08)]',
          'dark:shadow-[0_18px_52px_rgba(0,0,0,0.55),0_4px_10px_rgba(0,0,0,0.45)]',
          // Resting motion + state transitions.
          'transition-all duration-200 ease-out',
          'hover:-translate-y-px',
          'hover:shadow-[0_14px_44px_rgba(0,0,0,0.20),0_3px_8px_rgba(0,0,0,0.10)]',
          'dark:hover:shadow-[0_22px_60px_rgba(0,0,0,0.60),0_5px_12px_rgba(0,0,0,0.50)]',
          // Tap state — gentle press-down compresses the shadow.
          'active:translate-y-[1px] active:shadow-[0_6px_22px_rgba(0,0,0,0.16)]',
          'dark:active:shadow-[0_10px_36px_rgba(0,0,0,0.50)]',
          // Focus ring uses the active role's accent.
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          a.ring,
        )}
      >
        {/*
         * Inner top-edge highlight — a thin warm-white gradient line
         * just inside the top of the pill, mimicking the way real
         * glass catches light along its upper curve.
         */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"
        />

        {/*
         * Glass sheen — canonical `.glass-sheen` utility. Runs a
         * single slow specular sweep across the pill every ~10s.
         * `motion-safe:` and the @media rule in globals.css both
         * disable the animation under prefers-reduced-motion.
         */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/4 motion-safe:glass-sheen"
        />

        {/*
         * Accent edge sheen — a 1px hairline glow at the bottom
         * inner edge of the pill, colored by the active role.
         * Replaces the earlier role-coloured dot (which read as a
         * status indicator). The opacity bumps on hover/focus so
         * the role identity intensifies as the user commits.
         */}
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-6 bottom-[3px] h-px rounded-full',
            'opacity-55 transition-opacity duration-300',
            'group-hover:opacity-90 group-focus-visible:opacity-90',
            a.bg,
          )}
        />

        {/* Label — larger, semibold, deep ink in both modes. */}
        <span className="relative text-[1.0625rem] font-semibold tracking-[-0.005em] text-night-surface sm:text-[1.125rem]">
          {active.cta}
        </span>

        {/* Arrow — intentional weight + subtle motion on hover/focus. */}
        <ArrowRight
          aria-hidden
          size={18}
          strokeWidth={2.25}
          className="relative text-night-surface/85 transition-transform duration-300 ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
        />
      </Link>
    </div>
  );
}
