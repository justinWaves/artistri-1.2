/**
 * Artistrí radius tokens.
 *
 * The canonical premium card radius is **28px** (`card`). Use it for
 * any surface that should feel like a tactile object — work cards,
 * journey cards, account-type cards, hero CTA surfaces.
 *
 * Smaller radii cover inputs, secondary buttons, and small chips.
 * Pill (999px) is for badges and primary CTAs.
 */

export const radius = {
  none: 0,
  sm:   4,    // tags, small chips
  md:   8,    // inputs, secondary buttons
  lg:   14,   // surfaces, dialogs
  xl:   24,   // hero cards, glass surfaces
  card: 28,   // CANONICAL premium card radius
  pill: 999,  // pills, badges, primary CTAs
} as const;

/**
 * CSS-variable-friendly string values. Use these when building CSS
 * recipes that drop into `:root`:
 *
 *   --radius-card: 28px;
 *   --radius-pill: 999px;
 */
export const radiusCss = {
  none: '0px',
  sm:   '4px',
  md:   '8px',
  lg:   '14px',
  xl:   '24px',
  card: '28px',
  pill: '999px',
} as const;

export type ArtistriRadius = typeof radius;
