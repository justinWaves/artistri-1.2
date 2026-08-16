/**
 * Artistrí content verticals — canonical (Milestone 3+).
 *
 * Source of truth for the **categories of work** Artistrí ships at
 * launch. These verticals power:
 *
 *   - The pitch-deck cover tag row on the root gateway
 *     (`<CultureTags />` / `<ContentVerticalTag />`)
 *   - The Channel filter chip row (`/app/discover`)
 *   - Discovery filters and library shelves
 *   - Curator scope declarations (future)
 *   - Editorial taxonomy in marketing pages
 *
 * Treat the values here as **product taxonomy, not decorative chips**.
 * Don't add a new vertical to ship a single feature — add it because
 * the brand has decided to make room for that surface.
 *
 * # Launch scope
 *
 *   Music · Visual Art · Physical Art · Food · Film · Events
 *
 * Film was promoted from `FutureContentVertical` in the Channel +
 * Work Viewer slice (2026-05). It wears a warm-bronze color token
 * so it sits beside Music (Ember Coral) without competing.
 *
 * # Why no Literature / Writing at launch
 *
 * Substack, Medium, and the broader newsletter ecosystem already
 * serve writing-led channels well. Adding Literature would also
 * widen scope at a moment when Artistrí is trying to become legible
 * for visual, sonic, physical, culinary, and event-based work first.
 * Writing remains a `FutureContentVertical` and may be added later
 * once the editorial Journey surface for prose is properly designed.
 *
 * # Database compatibility
 *
 * The live `WorkMedium` enum (`packages/product-types/src/works.ts`)
 * still includes `book` for forward compatibility with archival
 * imports. We do **not** remove DB enum values; we simply do not
 * surface Literature as a launch vertical in product UI.
 */

/* -------------------- Types -------------------- */

/**
 * The six launch verticals. Anything outside this set must be a
 * `FutureContentVertical` until the brand promotes it.
 */
export type ContentVertical =
  | 'music'
  | 'visual_art'
  | 'physical_art'
  | 'food'
  | 'film'
  | 'events';

/**
 * Verticals we have explicitly considered but **deferred past
 * launch.** Listed here so the codebase has a stable name for them
 * (analytics events, doc references) without giving them a UI
 * affordance yet.
 */
export type FutureContentVertical =
  | 'writing'
  | 'design'
  | 'fashion'
  | 'architecture';

/**
 * Canonical color token for a vertical. Maps to Artistrí brand
 * roles, not raw hex values, so dark-mode remapping continues to
 * work via the `--ember` / `--violet` / `--mint` / `--ink` /
 * `--bronze` channels in `apps/web/styles/globals.css`.
 *
 *   ember     — Ember Coral (Music)
 *   violet    — Sonic Violet (Visual Art)  [explicitly allowed as
 *               a tag accent]
 *   ink       — Ink Black + Paper Warm contrast (Physical Art)
 *   mint      — Mint Signal (Food)
 *   bronze    — Bronze, warm deep orange (Film); sits beside Music
 *               (Ember) as the second warm-anchor color
 *   emberSoft — Ember Coral at reduced opacity, reads pink-rose;
 *               sibling-warmth to Music without competing with it
 *               (Events)
 */
export type ContentVerticalColorToken =
  | 'ember'
  | 'violet'
  | 'ink'
  | 'mint'
  | 'bronze'
  | 'emberSoft';

export interface ContentVerticalMeta {
  /** Stable identifier — use as a key, in URLs, in analytics. */
  id: ContentVertical;
  /** Display label as it appears in the UI tag row. */
  label: string;
  /** Canonical color role this vertical wears. */
  colorToken: ContentVerticalColorToken;
  /** One-line editorial description. Reads as a museum placard. */
  description: string;
}

export interface FutureContentVerticalMeta {
  id: FutureContentVertical;
  label: string;
  /** Why we're holding back at launch. */
  reason: string;
}

/* -------------------- Launch verticals -------------------- */

export const CONTENT_VERTICALS = [
  {
    id: 'music',
    label: 'Music',
    colorToken: 'ember',
    description:
      'Songs, records, mixes, scores, and sound-led releases.',
  },
  {
    id: 'visual_art',
    label: 'Visual Art',
    colorToken: 'violet',
    description:
      'Painting, photography, digital art, illustration, and visual worlds.',
  },
  {
    id: 'physical_art',
    label: 'Physical Art',
    colorToken: 'ink',
    description:
      'Objects, sculpture, apparel, books, and crafted things.',
  },
  {
    id: 'food',
    label: 'Food',
    colorToken: 'mint',
    description:
      'Culinary work, dinners, menus, tastings, and food culture.',
  },
  {
    id: 'film',
    label: 'Film',
    colorToken: 'bronze',
    description:
      'Film clips, music videos, shorts, and moving image work.',
  },
  {
    id: 'events',
    label: 'Events',
    colorToken: 'emberSoft',
    description:
      'Performances, residencies, drops, salons, and gatherings.',
  },
] as const satisfies ReadonlyArray<ContentVerticalMeta>;

/* -------------------- Future verticals -------------------- */

export const FUTURE_CONTENT_VERTICALS = [
  {
    id: 'writing',
    label: 'Writing',
    reason:
      'Substack / Medium serve writing channels well; add once Artistrí has a distinct editorial Journey for prose.',
  },
  {
    id: 'design',
    label: 'Design',
    reason:
      'Industrial / graphic design overlaps Visual Art and Physical Art at launch; promote once a clear scope emerges.',
  },
  {
    id: 'fashion',
    label: 'Fashion',
    reason:
      'Drop / look-book mechanics deserve their own commerce surface; defer past launch.',
  },
  {
    id: 'architecture',
    label: 'Architecture',
    reason:
      'Long-gestation, location-bound work; needs a Venue-adjacent surface that does not exist yet.',
  },
] as const satisfies ReadonlyArray<FutureContentVerticalMeta>;

/* -------------------- Helpers -------------------- */

const VERTICAL_BY_ID: Readonly<Record<ContentVertical, ContentVerticalMeta>> =
  Object.fromEntries(CONTENT_VERTICALS.map((v) => [v.id, v])) as Readonly<
    Record<ContentVertical, ContentVerticalMeta>
  >;

/** Look up the metadata for a launch vertical by id. */
export function getContentVertical(id: ContentVertical): ContentVerticalMeta {
  return VERTICAL_BY_ID[id];
}

/** Type guard — distinguishes launch verticals from future ones. */
export function isLaunchContentVertical(
  value: string,
): value is ContentVertical {
  return Object.prototype.hasOwnProperty.call(VERTICAL_BY_ID, value);
}
