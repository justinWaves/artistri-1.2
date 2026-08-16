/**
 * Artistrí shadow tokens.
 *
 * Premium products avoid the default browser drop-shadow look.
 * A premium shadow has two layers:
 *   1. A near-imperceptible ambient shadow.
 *   2. A slightly tighter contact shadow.
 *
 * Glow shadows use the brand accents (Ember, Violet) to add warmth
 * to paid / discovery moments — use sparingly.
 *
 * The canonical "soft" shadow from the brand book is
 *   `0 24px 80px rgba(10, 9, 13, .10)`
 * — the workhorse for cards, panels, and elevated surfaces.
 */

export const shadows = {
  none: 'none',

  /** Hairline above border — used to add depth to a sticky bar. */
  whisper: '0 1px 0 0 hsl(var(--border) / 0.5)',

  /** Quiet ambient lift, suitable for default cards / inputs. */
  ambient:
    '0 1px 2px hsl(var(--foreground) / 0.04), 0 4px 24px -8px hsl(var(--foreground) / 0.08)',

  /** Workhorse premium shadow — canonical brand book value. */
  soft: '0 24px 80px rgba(10, 9, 13, 0.10)',

  /** Stronger lift for raised surfaces (modals, popovers). */
  raised:
    '0 1px 2px hsl(var(--foreground) / 0.06), 0 8px 28px -10px hsl(var(--foreground) / 0.16)',

  /** Floating UI (toast, dropdown). */
  elevated:
    '0 2px 4px hsl(var(--foreground) / 0.08), 0 24px 60px -16px hsl(var(--foreground) / 0.24)',

  /** Legacy alias for `elevated` — kept so existing Tailwind config
      `shadow-floating` keeps resolving. Prefer `elevated`. */
  floating:
    '0 2px 4px hsl(var(--foreground) / 0.08), 0 24px 60px -16px hsl(var(--foreground) / 0.24)',

  /** Ember-tinted glow for paid / support CTAs. */
  glowEmber:
    '0 24px 60px -20px hsl(var(--ember) / 0.45), 0 4px 16px -4px hsl(var(--ember) / 0.20)',

  /** Violet-tinted glow for discovery moments. */
  glowViolet:
    '0 24px 60px -20px hsl(var(--violet) / 0.45), 0 4px 16px -4px hsl(var(--violet) / 0.20)',

  /** Focus ring — composed via box-shadow so it doesn't stack with `outline`. */
  ringFocus: '0 0 0 3px hsl(var(--ring) / 0.32)',
} as const;

export type ArtistriShadows = typeof shadows;
