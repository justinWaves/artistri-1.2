/**
 * Artistrí spacing tokens.
 *
 * Spacious editorial layouts breathe. We expose explicit container widths
 * and scale tokens so both web (Tailwind) and mobile (RN) can stay aligned.
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40,
  '2xl': 64,
  '3xl': 96,
  '4xl': 128,
} as const;

export const containers = {
  prose: 680,
  reading: 760,
  page: 1180,
  wide: 1440,
} as const;

export const radii = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 14,
  xl: 24,
  pill: 999,
} as const;

export type ArtistriSpacing = typeof spacing;
export type ArtistriContainers = typeof containers;
export type ArtistriRadii = typeof radii;
