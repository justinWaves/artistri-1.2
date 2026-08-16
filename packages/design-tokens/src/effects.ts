/**
 * Artistrí motion + depth tokens.
 *
 * These are the soft-edged shadows, gradients, and motion easing that give
 * Artistrí its premium-but-restrained feel. Like the rest of the token
 * system, gradient *recipes* are encoded here as CSS strings so they can be
 * dropped into `globals.css` or used directly in `style={{ background }}`.
 */

/**
 * Editorial easing — favored by serious editorial publications. Faster
 * out, slow settle. Avoid linear and avoid bouncy.
 */
export const easing = {
  editorial: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  enter: 'cubic-bezier(0.16, 1, 0.3, 1)',
  exit: 'cubic-bezier(0.7, 0, 0.84, 0)',
} as const;

export const durations = {
  fast: '150ms',
  base: '240ms',
  slow: '420ms',
  slower: '720ms',
  drift: '18s',
} as const;

/**
 * Soft, multi-layered shadows. Premium products avoid the default browser
 * "drop shadow" look — instead we layer a near-imperceptible ambient shadow
 * with a slightly tighter contact shadow.
 */
export const shadows = {
  none: 'none',
  whisper: '0 1px 0 0 hsl(var(--border) / 0.5)',
  ambient:
    '0 1px 2px hsl(var(--foreground) / 0.04), 0 4px 24px -8px hsl(var(--foreground) / 0.08)',
  raised:
    '0 1px 2px hsl(var(--foreground) / 0.06), 0 8px 28px -10px hsl(var(--foreground) / 0.16)',
  floating:
    '0 2px 4px hsl(var(--foreground) / 0.08), 0 24px 60px -16px hsl(var(--foreground) / 0.24)',
  ringFocus: '0 0 0 3px hsl(var(--ring) / 0.32)',
} as const;

/**
 * Gradient recipes. These all take theme variables, so they automatically
 * adapt to light/dark. Use sparingly — a single atmospheric gradient on the
 * page background plus one accent glow per hero is plenty.
 *
 * Brand red anchors the system (`redGlow`, `roseSmoke`, `heroAura`).
 * Bronze and verdigris remain as supporting atmospheres for verified
 * surfaces and gentle ambient sections.
 */
export const gradients = {
  smokyLight:
    'radial-gradient(ellipse 80% 60% at 50% 0%, hsl(var(--background-elev)) 0%, hsl(var(--background)) 60%)',
  smokyDark:
    'radial-gradient(ellipse 80% 60% at 50% 0%, hsl(var(--background-soft)) 0%, hsl(var(--background)) 70%)',

  // Soft ambient wash: a hint of brand red plus a whisper of mint.
  // Used on long sections where atmosphere should be felt, not seen.
  auroraSoft:
    'radial-gradient(circle at 20% 0%, hsl(var(--accent) / 0.08) 0%, transparent 40%), radial-gradient(circle at 90% 30%, hsl(var(--verdigris) / 0.06) 0%, transparent 45%)',

  // Centered red glow — the workhorse for hero atmospheres and feature cards.
  redGlow:
    'radial-gradient(circle at 50% 50%, hsl(var(--accent) / 0.22) 0%, transparent 65%)',

  // Two-stage smoky red: a brighter red bloom layered with a softer
  // blush halo. Reads as "warm, alive, premium" without flooding red.
  roseSmoke:
    'radial-gradient(circle at 70% 20%, hsl(var(--accent) / 0.16) 0%, transparent 38%), radial-gradient(circle at 35% 70%, hsl(var(--brand-rose) / 0.14) 0%, transparent 42%)',

  // Cinematic linear blend for full-bleed hero panels: bright red →
  // rose → oxblood. Use behind dark text or as the body of a luxury CTA.
  heroAura:
    'linear-gradient(135deg, hsl(var(--brand-red) / 0.95) 0%, hsl(var(--brand-rose) / 0.78) 45%, hsl(var(--brand-oxblood) / 0.95) 100%)',

  // Gentle card-level diagonal sheen, used as a passive overlay on
  // feature cards (combine with `cta-sheen` for hover sweep).
  cardSheen:
    'linear-gradient(135deg, hsl(var(--accent-muted) / 0.5) 0%, transparent 40%, hsl(var(--bronze-soft) / 0.4) 100%)',

  bronzeGlow:
    'radial-gradient(ellipse 60% 40% at 50% 100%, hsl(var(--bronze) / 0.18) 0%, transparent 60%)',

  hairline:
    'linear-gradient(90deg, transparent 0%, hsl(var(--border-strong) / 0.6) 50%, transparent 100%)',
} as const;

export type ArtistriEasing = typeof easing;
export type ArtistriDurations = typeof durations;
export type ArtistriShadows = typeof shadows;
export type ArtistriGradients = typeof gradients;
