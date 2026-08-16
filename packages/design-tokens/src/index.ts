/**
 * Artistrí design tokens — canonical entry point.
 *
 * Consumers should import named exports from here:
 *
 *   import { brandPalette, lightTheme, darkTheme, shadows, gradients }
 *     from '@artistri/design-tokens';
 *
 * The legacy `./effects` subpath is preserved for backward
 * compatibility (it still re-exports the old shadow / gradient /
 * motion shapes). New code should import from the named modules:
 * `./colors`, `./radius`, `./shadows`, `./motion`, `./gradients`,
 * `./typography`, `./spacing`.
 */

// Colors — foundation palette + role tokens (light/dark) + legacy palette
export * from './colors';

// Spacing + container scales
export * from './spacing';

// Typography roles + scales
export * from './typography';

// Radius scale (incl. canonical 28px card radius)
export * from './radius';

// Shadows — soft, elevated, glow recipes
export * from './shadows';

// Motion — durations, easings, shimmer guidance, reduced-motion policy
export * from './motion';

// Gradients — paper / canvas / coral / violet / dark recipes
export * from './gradients';
