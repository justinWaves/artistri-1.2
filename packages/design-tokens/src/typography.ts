/**
 * Artistrí typography tokens — single-voice system (2026-07).
 *
 * Type roles:
 *   - "display": same face as body (Inter), differentiated by WEIGHT
 *     (semibold/bold) + tight tracking, never by a second typeface.
 *     The former editorial serif register is retired.
 *   - "body": humanist sans for UI and reading.
 *   - "mono": provenance labels / eyebrows / IDs — the letterspaced
 *     uppercase "museum placard" voice that carries the premium register.
 *
 * Concrete font selection is finalized at the app layer (Next.js font loader,
 * Expo font loader). These are the *roles*; the app picks faces.
 */

export const fontFamilies = {
  display: ['"Inter"', 'system-ui', 'sans-serif'],
  body: ['"Inter"', '"Söhne"', 'system-ui', 'sans-serif'],
  mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'ui-monospace', 'monospace'],
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 22,
  '2xl': 28,
  '3xl': 36,
  '4xl': 48,
  '5xl': 64,
  '6xl': 84,
} as const;

export const lineHeights = {
  tight: 1.1,
  snug: 1.25,
  normal: 1.45,
  relaxed: 1.6,
  loose: 1.85,
} as const;

export const letterSpacings = {
  tight: '-0.02em',
  normal: '0em',
  wide: '0.02em',
  display: '-0.025em',
} as const;

export type ArtistriTypography = {
  fontFamilies: typeof fontFamilies;
  fontSizes: typeof fontSizes;
  lineHeights: typeof lineHeights;
  letterSpacings: typeof letterSpacings;
};
