/**
 * Channel filter taxonomy — the slim subset of `CONTENT_VERTICALS`
 * surfaced as content-type filter chips on the Channel
 * (`/app/discover`).
 *
 * Two principles drive this file:
 *
 *   1. **PM-flavored labels live here, not in the canonical
 *      taxonomy.** The canonical product taxonomy uses "Visual Art"
 *      and "Physical Art"; the Channel filter row reads "Painting"
 *      and "Object" because that's what feels right in a compact
 *      discovery surface. The override is confined to this module
 *      so the rest of the product keeps the canonical labels.
 *
 *   2. **Events are intentionally absent from the Channel filter.**
 *      Events live on a Venue surface, not the work-card surface.
 *      They remain in `CONTENT_VERTICALS` so the rest of the
 *      product (Curator scope, marketing taxonomy) can reach for
 *      them, but the Channel does not surface them as a chip.
 *
 * Channel filter mode (separate from content type):
 *
 *   Newest    — order by `published_at desc`
 *   Popular   — order by `saved_count desc`
 *   Local     — coming-soon (geolocation infra)
 *
 * These two filter rows compose: a viewer can be "Newest + Music",
 * "Popular + Painting", etc.
 */

import type { ContentVertical } from './content-verticals';

/* -------------------- Discovery mode (top row) -------------------- */

export type ChannelDiscoveryMode = 'newest' | 'popular' | 'local';

export interface ChannelDiscoveryModeMeta {
  id: ChannelDiscoveryMode;
  label: string;
  /** When true, the chip renders as disabled / coming-soon. */
  comingSoon: boolean;
}

export const CHANNEL_DISCOVERY_MODES = [
  { id: 'newest', label: 'Newest', comingSoon: false },
  { id: 'popular', label: 'Popular', comingSoon: false },
  { id: 'local', label: 'Local', comingSoon: true },
] as const satisfies ReadonlyArray<ChannelDiscoveryModeMeta>;

export const DEFAULT_CHANNEL_DISCOVERY_MODE: ChannelDiscoveryMode = 'newest';

export function isChannelDiscoveryMode(
  value: unknown,
): value is ChannelDiscoveryMode {
  if (typeof value !== 'string') return false;
  return CHANNEL_DISCOVERY_MODES.some((m) => m.id === value);
}

/* -------------------- Content type (bottom row) -------------------- */

/**
 * The ordered subset of `ContentVertical` ids surfaced as filter
 * chips on the Channel. `events` is deliberately excluded.
 */
export const CHANNEL_FILTER_VERTICALS = [
  'music',
  'visual_art',
  'food',
  'physical_art',
  'film',
] as const satisfies ReadonlyArray<ContentVertical>;

export type ChannelFilterVertical =
  (typeof CHANNEL_FILTER_VERTICALS)[number];

/**
 * Channel-only label overrides. The canonical taxonomy keeps
 * "Visual Art" and "Physical Art"; the Channel filter row swaps
 * to PM-recommended labels that read better in a compact chip
 * row. Lookups outside the Channel must continue to use the
 * canonical labels from `getContentVertical()`.
 */
export const CHANNEL_FILTER_LABEL_OVERRIDES: Partial<
  Record<ChannelFilterVertical, string>
> = {
  visual_art: 'Painting',
  physical_art: 'Object',
};

export function getChannelFilterLabel(
  id: ChannelFilterVertical,
  canonicalLabel: string,
): string {
  return CHANNEL_FILTER_LABEL_OVERRIDES[id] ?? canonicalLabel;
}

export function isChannelFilterVertical(
  value: unknown,
): value is ChannelFilterVertical {
  if (typeof value !== 'string') return false;
  return (CHANNEL_FILTER_VERTICALS as readonly string[]).includes(value);
}

/* -------------------- DB medium mapping -------------------- */

/**
 * Live database `work_medium` enum values. We restate this here so
 * the mapping table is self-contained and doesn't drag a DB-types
 * import into `@artistri/product-types` (which is deliberately
 * decoupled from `@artistri/db`).
 *
 * Source of truth: `supabase/migrations/0001_initial_schema.sql`
 * (and `supabase/migrations/0008_work_medium_food.sql` which adds
 * `food`). If the DB enum changes, update this union too.
 */
export type DbWorkMedium =
  | 'music'
  | 'visual_art'
  | 'film'
  | 'apparel'
  | 'writing'
  | 'sculpture'
  | 'food'
  | 'other';

/**
 * Map a Channel filter vertical to the live database `work_medium`
 * value(s) it represents.
 *
 *   music         → 'music'
 *   visual_art    → 'visual_art'
 *   food          → 'food' (new DB enum value)
 *   physical_art  → 'sculpture' | 'apparel'  (the tangible "Object" bucket)
 *   film          → 'film'
 *
 * Returns a tuple so callers can `.in()` against the DB. Always
 * returns at least one value.
 */
export function verticalToDbMedium(
  vertical: ChannelFilterVertical,
): readonly DbWorkMedium[] {
  switch (vertical) {
    case 'music':
      return ['music'];
    case 'visual_art':
      return ['visual_art'];
    case 'food':
      return ['food'];
    case 'physical_art':
      return ['sculpture', 'apparel'];
    case 'film':
      return ['film'];
  }
}

/**
 * Reverse map — given a DB `work_medium` value, return the Channel
 * filter vertical it belongs to (or `null` when the medium doesn't
 * surface in the Channel filter row, e.g. `writing` or `other`).
 *
 * Used by the Work Viewer to surface the correct ContentVerticalTag
 * for the focused work.
 */
export function dbMediumToVertical(
  medium: DbWorkMedium,
): ChannelFilterVertical | null {
  switch (medium) {
    case 'music':
      return 'music';
    case 'visual_art':
      return 'visual_art';
    case 'food':
      return 'food';
    case 'sculpture':
    case 'apparel':
      return 'physical_art';
    case 'film':
      return 'film';
    default:
      return null;
  }
}
