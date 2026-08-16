/**
 * Artistrí motion tokens.
 *
 * Motion is slow, confident, and editorial. Light passing across a
 * premium object — never a loading indicator, never a feed.
 *
 * Three durations cover the system:
 *   - 300ms — UI transitions (hover, focus, color swaps)
 *   - 500ms — surface reveals, panel slides
 *   - 700ms — hero entrances, premium reveals
 *
 * Continuous decorative animations (shimmer, drift) cycle in the
 * 8–10s range with held off-screen pauses, so they read as a single
 * deliberate moment instead of a constant loop.
 *
 * **All animation must respect `prefers-reduced-motion`.** Components
 * implementing decorative motion should freeze it (set `animation:
 * none`) and skip transitions for users with that preference.
 */

export const durations = {
  /** UI transitions — the "instant" feel for color/border changes. */
  fast:    '300ms',
  /** Surface reveals — slide-in panels, dialog enters. */
  base:    '500ms',
  /** Hero entrances — large reveals, page-load animation. */
  slow:    '700ms',
  /** Decorative drift — atmospheric backgrounds. */
  drift:   '18s',
  /** Shimmer cycle — wordmark / surface shimmer. */
  shimmer: '9s',
} as const;

export const easings = {
  /** Workhorse ease-out — confident enter. */
  easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
  /** Editorial — slightly faster out, slow settle. */
  premium: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  /** Linear — for continuous animations only (shimmer sweep). */
  linear:  'linear',
  /** Symmetric ease-in-out — surface enters/exits. */
  inOut:   'cubic-bezier(0.45, 0, 0.55, 1)',
} as const;

/**
 * Shimmer guidance — encoded so consumers can build their own
 * shimmer recipes without re-deriving the timing decisions.
 */
export const shimmer = {
  /** Total cycle duration. */
  cycle: '9s',
  /** Linear timing inside the sweep — uniform velocity, no eye-tricking acceleration. */
  timing: 'linear',
  /**
   * Keyframe layout: hold off-screen 0–30%, sweep 30–70%, hold
   * off-screen 70–100%. Each cycle reads as a single light-pass.
   */
  keyframes: {
    rest1: { stop: '0%, 30%', position: '200% 50%' },
    rest2: { stop: '70%, 100%', position: '-120% 50%' },
  },
} as const;

/**
 * `prefers-reduced-motion` policy:
 *
 *   - Decorative continuous animations (shimmer, drift, gradient
 *     pulses) are disabled (`animation: none`).
 *   - Functional transitions (hover color changes, focus state)
 *     remain at full speed — they convey state, not delight.
 *   - Page-level reveal animations (fade-up) are reduced to a
 *     near-instant fade or skipped entirely.
 *
 * Implement via the standard CSS guard:
 *
 *   @media (prefers-reduced-motion: reduce) {
 *     .logo-shimmer { animation: none; }
 *     .animate-drift { animation: none; }
 *   }
 */
export const reducedMotion = {
  policy:
    'Decorative continuous animations disabled. Functional transitions retained. Page-level reveals reduced to near-instant fade.',
} as const;

export type ArtistriDurations = typeof durations;
export type ArtistriEasings = typeof easings;
export type ArtistriShimmer = typeof shimmer;
