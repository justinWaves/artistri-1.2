/**
 * Artistrí gradient tokens — canonical recipes for warm atmosphere
 * and cinematic depth.
 *
 * # Atmospheric Background Standard (canonical, 2026-05)
 *
 * Every page-level background MUST come from one of:
 *
 *   page          paper → canvas wash (light) / ink → night wash (dark)
 *   atmosphere    page wash + restrained ember + forest blooms (the
 *                 site-wide ambient layer painted by `body::before`)
 *   auth          quieter atmosphere tuned for the root sign-in panel
 *   surface       interior card / panel wash (canvas → parchment)
 *   mediaOverlay  scrim used to dissolve imagery into the surface
 *                 (paper-tinted in light, ink-tinted in dark)
 *
 * Each gradient is encoded as a CSS string ready to drop into
 * `style={{ background }}` or into a CSS rule in `globals.css`. The
 * web app also exposes them as `--gradient-*` CSS variables so
 * components can use `bg-[image:var(--gradient-atmosphere-dark)]` or
 * the `.bg-artistri-{page,atmosphere,auth,surface}` utility classes.
 *
 * Hierarchy reminders:
 *   - Sonic Violet is NOT a primary background. Reserve for
 *     shimmer / discovery accents.
 *   - Deep Plum may appear as a low-opacity depth foundation only,
 *     never a dominant wash.
 *   - Ember Coral is the brand warmth anchor (lower-left convention).
 *   - Forest Shadow is the organic counterweight (upper-right).
 *
 * Legacy recipes (`smokyCoral`, `sonicViolet`, `darkPlum`) are kept
 * for back-compat with the marketing pages until those migrate to
 * the canonical Atmospheric Background tokens.
 */

const ATMOSPHERE_LIGHT =
  'radial-gradient(circle at 18% 82%, hsl(var(--ember) / 0.10) 0%, transparent 38%), ' +
  'radial-gradient(circle at 82% 18%, hsl(var(--mint) / 0.08) 0%, transparent 42%), ' +
  'radial-gradient(ellipse 90% 60% at 50% 0%, hsl(var(--background-elev)) 0%, hsl(var(--background)) 60%)';

const ATMOSPHERE_DARK =
  'radial-gradient(circle at 18% 82%, hsl(var(--ember) / 0.16) 0%, transparent 34%), ' +
  'radial-gradient(circle at 82% 18%, hsl(var(--forest-shadow) / 0.26) 0%, transparent 38%), ' +
  'radial-gradient(circle at 68% 60%, hsl(var(--deep-plum) / 0.10) 0%, transparent 36%), ' +
  'linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--background-soft)) 44%, hsl(var(--background)) 100%)';

const AUTH_LIGHT =
  'radial-gradient(ellipse 70% 55% at 14% 92%, hsl(var(--ember) / 0.09) 0%, transparent 55%), ' +
  'radial-gradient(circle at 82% 18%, hsl(var(--mint) / 0.05) 0%, transparent 45%), ' +
  'linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--background-soft)) 100%)';

const AUTH_DARK =
  'radial-gradient(ellipse 70% 55% at 14% 92%, hsl(var(--ember) / 0.18) 0%, transparent 55%), ' +
  'radial-gradient(circle at 82% 18%, hsl(var(--forest-shadow) / 0.16) 0%, transparent 42%), ' +
  'linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--background-soft)) 100%)';

const PAGE_LIGHT =
  'linear-gradient(180deg, hsl(var(--paper)) 0%, hsl(var(--canvas)) 100%)';

const PAGE_DARK =
  'linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--background-soft)) 100%)';

const SURFACE_LIGHT =
  'linear-gradient(180deg, hsl(var(--canvas)) 0%, hsl(var(--parchment)) 100%)';

const SURFACE_DARK =
  'linear-gradient(180deg, hsl(var(--surface)) 0%, hsl(var(--surface-soft) / 0.6) 100%)';

const MEDIA_OVERLAY_LIGHT =
  'linear-gradient(180deg, hsl(var(--paper) / 0.20) 0%, hsl(var(--paper) / 0.70) 50%, hsl(var(--canvas)) 100%)';

const MEDIA_OVERLAY_DARK =
  'linear-gradient(180deg, hsl(var(--ink) / 0.15) 0%, hsl(var(--ink) / 0.40) 50%, hsl(var(--background)) 100%)';

export const gradients = {
  /* ----- CANONICAL — Atmospheric Background Standard ----- */

  /** Page wash. Light: paper → canvas. Dark: ink → night-soft. */
  page: { light: PAGE_LIGHT, dark: PAGE_DARK },

  /**
   * Site-wide ambient atmosphere. Painted by `body::before` so every
   * page inherits it. Two warm anchors (ember lower-left, forest
   * upper-right) over the page wash.
   */
  atmosphere: { light: ATMOSPHERE_LIGHT, dark: ATMOSPHERE_DARK },

  /**
   * Quieter atmosphere tuned for the root auth panel — same anchors
   * as `atmosphere`, lower opacities so the form stays the focus.
   */
  auth: { light: AUTH_LIGHT, dark: AUTH_DARK },

  /** Interior surface (cards, brand panels). canvas → parchment. */
  surface: { light: SURFACE_LIGHT, dark: SURFACE_DARK },

  /**
   * Vertical scrim used to dissolve imagery into the page surface.
   * Light tints toward Paper Warm; dark tints toward Ink Black.
   */
  mediaOverlay: { light: MEDIA_OVERLAY_LIGHT, dark: MEDIA_OVERLAY_DARK },

  /* ----- WARM / PAPER (legacy, retained for marketing pages) ----- */

  paperWarm:
    'linear-gradient(180deg, hsl(var(--paper)) 0%, hsl(var(--canvas)) 100%)',

  parchmentRise:
    'linear-gradient(180deg, hsl(var(--canvas)) 0%, hsl(var(--parchment)) 100%)',

  surfaceGlow:
    'radial-gradient(ellipse 80% 60% at 50% 0%, hsl(var(--background-elev)) 0%, hsl(var(--background)) 60%)',

  /* ----- ACCENT ATMOSPHERES (legacy decorative recipes) ----- */

  /**
   * @deprecated Use `gradients.atmosphere` / `gradients.auth` instead.
   * Smoky coral + plum bloom that pre-dates the Atmospheric Background
   * Standard. Kept only for the marketing apply pages.
   */
  smokyCoral:
    'radial-gradient(ellipse 70% 55% at 14% 92%, hsl(var(--ember) / 0.18) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 92% 6%, hsl(var(--ember) / 0.07) 0%, transparent 50%), radial-gradient(ellipse 120% 22% at 50% 100%, hsl(var(--deep-plum) / 0.18) 0%, transparent 60%)',

  /**
   * @deprecated Sonic Violet is no longer a primary background.
   * Reserve violet for shimmer / discovery accents only.
   */
  sonicViolet:
    'radial-gradient(ellipse 70% 55% at 18% 84%, hsl(var(--violet) / 0.14) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 88% 8%, hsl(var(--violet) / 0.06) 0%, transparent 50%)',

  /**
   * @deprecated Use `gradients.atmosphere.dark`. The plum-dominant
   * dark wash this produced is the look the new standard removes.
   */
  darkPlum:
    'linear-gradient(160deg, hsl(var(--night-surface)) 0%, hsl(var(--deep-plum)) 60%, hsl(var(--night-surface)) 100%)',

  /** Subtle hairline divider — horizontal sweep used as section breaks. */
  hairline:
    'linear-gradient(90deg, transparent 0%, hsl(var(--border-strong) / 0.6) 50%, transparent 100%)',
} as const;

export type ArtistriGradients = typeof gradients;
