/**
 * Artistrí color tokens — canonical (Milestone 3).
 *
 * Two layers:
 *
 *   1. Foundations — the brand's raw color values (Paper Warm,
 *      Ink Black, Ember Coral, etc.). Defined once. Source of
 *      truth for cross-platform consumers (web CSS, RN, Storybook).
 *
 *   2. Roles — semantic mappings (background, foreground, surface,
 *      accent, etc.) that components consume. Light + dark themes
 *      define how each foundation is mapped to a role.
 *
 * For the web app, role tokens are emitted as HSL channels in
 * `apps/web/styles/globals.css` (`<H> <S>% <L>%`) so they compose
 * with Tailwind's alpha modifier syntax (`bg-background/80`,
 * `bg-accent/30`). The hex foundations below are the raw source.
 *
 * Legacy red palette (#CA0013 system) is retained as `legacyTheme`
 * for the existing root login surface. Treat it as legacy — new
 * components must use the canonical tokens above.
 */

/* -------------------------------------------------------------------------- */
/* FOUNDATIONS — the brand's raw color values                                 */
/* -------------------------------------------------------------------------- */

/**
 * Canonical brand palette (from Artistrí Brand Book).
 *
 * Use these names in code. Use the role tokens (background, surface,
 * accent…) in components.
 */
export const brandPalette = {
  /** Warm gallery neutrals */
  ink:           '#0A090D',
  paper:         '#FFFDF9',
  canvas:        '#F3EEE8',
  parchment:     '#E9E1D8',
  borderClay:    '#BEB6AE',
  stone:         '#6E6A66',

  /** Accents — use with restraint */
  ember:         '#F35A62',
  violet:        '#7B57F6',
  mint:          '#8FE3C3',

  /** Dark depth */
  deepPlum:      '#3A3146',
  nightSurface:  '#17141B',
  forestShadow:  '#1D2B28',
} as const;

/* -------------------------------------------------------------------------- */
/* ROLE TOKENS — light theme (canonical)                                      */
/* -------------------------------------------------------------------------- */

/**
 * Light theme — warm gallery / paper-and-ink editorial.
 *
 * HSL channels. Map directly to CSS variables in `globals.css`:
 *   `--background: 40 25% 96%;`  =>  `bg-background`
 */
export const lightTheme = {
  /* Surfaces */
  background:        '40 50% 98%',     // Paper Warm   #FFFDF9
  backgroundSoft:    '34 25% 93%',     // Canvas Cream #F3EEE8
  backgroundElev:    '40 60% 99%',     // Brighter than background
  surface:           '34 25% 93%',     // Canvas Cream #F3EEE8
  surfaceSoft:       '32 22% 88%',     // Parchment    #E9E1D8

  /* Foreground */
  foreground:        '255 18% 5%',     // Ink Black    #0A090D
  foregroundSoft:    '24 12% 28%',
  muted:             '30 4% 42%',      // Stone Grey   #6E6A66 (slightly cooler)
  mutedForeground:   '32 4% 38%',

  /* Borders */
  border:            '30 13% 71%',     // Border Clay  #BEB6AE
  borderStrong:      '30 10% 55%',
  borderClay:        '30 13% 71%',
  stone:             '30 4% 42%',

  /* Cards */
  card:              '40 60% 99%',
  cardForeground:    '255 18% 5%',

  /* Brand surfaces (canonical) */
  paper:             '40 50% 98%',
  canvas:            '34 25% 93%',
  parchment:         '32 22% 88%',

  /* Primary action — ink-on-paper, the workhorse CTA */
  primary:           '255 18% 5%',     // Ink Black
  primaryForeground: '40 50% 98%',     // Paper Warm

  /* Accent (canonical) — Ember Coral. High-emotion, paid, support. */
  accent:            '356 87% 65%',    // Ember Coral  #F35A62
  accentForeground:  '40 50% 98%',
  accentMuted:       '356 90% 92%',
  ember:             '356 87% 65%',

  /* Discovery (canonical) — Sonic Violet */
  discovery:         '252 88% 66%',    // Sonic Violet #7B57F6
  discoveryForeground: '40 50% 98%',
  violet:            '252 88% 66%',

  /* Success (canonical) — Mint Signal */
  success:           '155 56% 73%',    // Mint Signal  #8FE3C3
  successForeground: '255 18% 5%',
  mint:              '155 56% 73%',

  /* Dark depth (used in atmospheric layers, not surfaces in light) */
  deepPlum:          '263 17% 23%',    // #3A3146
  nightSurface:      '263 14% 9%',     // #17141B
  forestShadow:      '170 20% 14%',    // #1D2B28

  /* Channel Stage — CRT TV chassis ("real TV" model).
     The chassis + rim + recess theme with the room; the glass stays
     dark glass in BOTH themes because a physical screen is dark
     glass. Light: warm cream/clay plastic like a vintage set. */
  tvChassis:         '32 20% 80%',     // warm clay/cream plastic body
  tvChassisRim:      '40 45% 96%',     // lit top-left bevel highlight
  tvChassisShadow:   '28 18% 42%',     // warm recess / bottom-right shadow
  tvGlassBase:       '26 12% 9%',      // dark warm glass behind media

  /* Signals — destructive intentionally darker than ember so error
     states still read as error and not as a brand moment. */
  destructive:       '2 70% 38%',
  destructiveSoft:   '2 45% 95%',
  warn:              '28 70% 42%',

  /* Focus ring */
  ring:              '356 87% 65%',
} as const;

/* -------------------------------------------------------------------------- */
/* ROLE TOKENS — dark theme (canonical)                                       */
/* -------------------------------------------------------------------------- */

/**
 * Dark theme — cinematic ink with warm cream foreground.
 *
 * Atmosphere hierarchy (Atmospheric Background Standard, 2026-05):
 *   Ink Black / Night Surface = primary page atmosphere.
 *   Forest Shadow            = organic depth + surface-soft tertiary.
 *   Deep Plum                = depth foundation, NOT dominant wash.
 *   Ember Coral              = controlled glow accent.
 *   Sonic Violet             = tertiary shimmer / discovery only.
 *
 * Canvas / surface / parchment used to map to Deep Plum, which gave
 * the right brand panel and dashboard chrome a noticeable purple
 * cast. They now map to inky neutrals that carry only a hint of the
 * Night Surface plum-warm undertone (saturation ~6%) so the system
 * reads cinematic rather than purple-SaaS.
 */
export const darkTheme = {
  /* Surfaces */
  background:        '263 14% 9%',     // Night Surface #17141B
  backgroundSoft:    '263 8% 12%',     // inky depth, not plum
  backgroundElev:    '263 8% 15%',
  surface:           '263 6% 17%',     // de-purpled (was Deep Plum 263 17% 23%)
  surfaceSoft:       '170 20% 14%',    // Forest Shadow #1D2B28

  /* Foreground */
  foreground:        '40 50% 96%',     // close to Paper Warm
  foregroundSoft:    '40 18% 78%',
  muted:             '30 8% 60%',
  mutedForeground:   '30 6% 65%',

  /* Borders */
  border:            '263 6% 26%',
  borderStrong:      '263 6% 36%',
  borderClay:        '30 8% 32%',
  stone:             '30 8% 60%',

  /* Cards */
  card:              '263 8% 15%',
  cardForeground:    '40 50% 96%',

  /* Brand surfaces */
  paper:             '40 30% 92%',     // for "paper-on-dark" callouts
  canvas:            '263 6% 13%',     // de-purpled (was Deep Plum)
  parchment:         '263 6% 10%',     // de-purpled (was Deep Plum-ish)

  /* Primary action — paper-on-ink in dark */
  primary:           '40 50% 96%',
  primaryForeground: '263 14% 9%',

  /* Accent — Ember Coral (slightly luminous in dark) */
  accent:            '356 90% 70%',
  accentForeground:  '263 14% 9%',
  accentMuted:       '356 40% 22%',
  ember:             '356 90% 70%',

  /* Discovery — Sonic Violet */
  discovery:         '252 90% 72%',
  discoveryForeground: '263 14% 9%',
  violet:            '252 90% 72%',

  /* Success — Mint Signal */
  success:           '155 60% 76%',
  successForeground: '263 14% 9%',
  mint:              '155 60% 76%',

  /* Dark depth (surfaces) */
  deepPlum:          '263 17% 23%',
  nightSurface:      '263 14% 9%',
  forestShadow:      '170 20% 14%',

  /* Channel Stage — CRT TV chassis ("real TV" model).
     Dark: warm near-black chassis (hue 24 family, no violet/blue
     drift). Rim is a subtle warm lit edge; recess goes to deep
     near-black. Glass stays dark glass, same as light. */
  tvChassis:         '24 12% 13%',     // warm near-black chassis body
  tvChassisRim:      '36 20% 26%',     // subtle warm lit bevel edge
  tvChassisShadow:   '24 30% 2%',      // deep near-black recess
  tvGlassBase:       '24 14% 4%',      // dark warm glass behind media

  /* Signals */
  destructive:       '2 65% 62%',
  destructiveSoft:   '2 30% 18%',
  warn:              '28 75% 60%',

  /* Focus ring */
  ring:              '356 90% 70%',
} as const;

/* -------------------------------------------------------------------------- */
/* LEGACY — the previous red-led palette                                      */
/* -------------------------------------------------------------------------- */

/**
 * Legacy red palette (#CA0013 system).
 *
 * Retained for the existing root login surface and any page that
 * still references `--accent` as the brand red. **New components
 * must not adopt these tokens.** They will be removed once the
 * legacy surfaces migrate to the canonical Ember Coral accent.
 */
export const legacyTheme = {
  light: {
    accent:        '355 100% 40%',     // #CA0013
    accentDeep:    '355 100% 24%',     // #7A000B
    rose:          '356 74% 64%',      // #E85D67
    blush:         '5 60% 90%',        // #F5D7D4
    oxblood:       '355 84% 13%',      // #3A0509
  },
  dark: {
    accent:        '355 100% 59%',     // #FF3045
    accentDeep:    '355 100% 40%',     // #CA0013
    rose:          '355 100% 73%',     // #FF7580
    blush:         '354 55% 15%',      // #3A1115
    oxblood:       '355 81% 7%',       // #210407
  },
} as const;

/**
 * Legacy palette retained for the mobile app / RN consumers and any
 * code that imports concrete hex values. Web app uses semantic
 * CSS-variable tokens (see `lightTheme`/`darkTheme`).
 */
export const colors = {
  ink: {
    900: '#0A090D',
    800: '#1A1815',
    700: '#2A2620',
    600: '#3D362D',
    500: '#5A5045',
    400: '#857A6E',
    300: '#A99F92',
    200: '#CFC6B8',
    100: '#E8E1D2',
    50:  '#F4EFE3',
  },
  paper: {
    DEFAULT: '#FFFDF9',
    soft:    '#FBF7ED',
    bright:  '#FFFEFB',
  },
  brand: {
    ember:   '#F35A62',
    violet:  '#7B57F6',
    mint:    '#8FE3C3',
    /** legacy */
    red:        '#CA0013',
    redDeep:    '#7A000B',
    rose:       '#E85D67',
    blush:      '#F5D7D4',
    oxblood:    '#3A0509',
  },
  accent: {
    50:  '#FBF1DD',
    100: '#F4DFB1',
    300: '#D9A65A',
    500: '#B07726',
    700: '#7A4F11',
  },
  signal: {
    success: '#8FE3C3',
    warn:    '#A8651A',
    danger:  '#F35A62',
    info:    '#7B57F6',
  },
} as const;

/* -------------------------------------------------------------------------- */
/* TYPES                                                                       */
/* -------------------------------------------------------------------------- */

export type ArtistriBrandPalette = typeof brandPalette;
export type ArtistriThemeChannels = typeof lightTheme;
export type ArtistriColors = typeof colors;
export type ArtistriLegacyTheme = typeof legacyTheme;
