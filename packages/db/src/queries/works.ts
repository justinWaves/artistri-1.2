import type { Creator, Edition, MediaAsset, Work } from '@artistri/schemas';
import type {
  ChannelDiscoveryMode,
  ChannelFilterVertical,
} from '@artistri/product-types';
import { verticalToDbMedium } from '@artistri/product-types';
import type { DiscoveryItem } from '@artistri/types';
import type { ArtistriSupabaseClient } from '../supabase-server';

type Client = ArtistriSupabaseClient;

interface PageArgs {
  limit?: number;
  cursor?: string | null;
  /** Optional `work_medium` filter. */
  medium?: Work['medium'];
  /**
   * When `medium` is `'other'`, treat it as the "everything not music
   * or visual_art" bucket — used by the editorial Channel's
   * `Listen / Look / Attend` modules.
   */
  mediumIsOtherBucket?: boolean;
}

const VISIBLE_WORK_STATUSES = ['published', 'featured'] as const;

/**
 * Channel browse query — the live source for `/app/discover` gallery.
 *
 * Composes two filter axes:
 *
 *   mode      — newest | popular | local
 *   vertical  — music | visual_art | physical_art | food | film
 *
 * Suppression: when `profile_id` is provided, results filter out
 * works the profile has a `not_interested_artist` or
 * `not_interested_type` signal against. The Channel does not show
 * works dismissed via a single-tap dismiss, either — that signal
 * row is keyed per (profile, work) so it suppresses re-display in
 * the same way.
 */
export interface ChannelQueryArgs {
  mode: ChannelDiscoveryMode;
  vertical: ChannelFilterVertical | null;
  /**
   * Authenticated viewer profile id (if any). When passed, the
   * query filters the result set against `work_signals` so
   * suppressed works do not reappear.
   */
  profile_id?: string | null;
  limit?: number;
  cursor?: string | null;
}

interface DiscoveryRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  medium: Work['medium'];
  published_at: string | null;
  saved_count: number | null;
  /**
   * Hero-media fields (migration `0016`). Drive the Channel Stage's
   * `<ChannelScreen>` render strategy. All nullable — legacy works
   * fall through to the `pickCover()` media-asset cover instead.
   */
  hero_media_url: string | null;
  hero_media_type: Work['hero_media_type'] | null;
  hero_aspect: Work['hero_aspect'] | null;
  hero_fit_mode: Work['hero_fit_mode'] | null;
  hero_poster_url: string | null;
  /**
   * Music snippet fields (migration `0010`). Hoisted into the
   * discovery row so the Channel Stage's `<ChannelPlaybackBar>`
   * can play the active work without a second round-trip. All
   * null on non-music works.
   */
  snippet_url: string | null;
  snippet_start_seconds: number | null;
  snippet_end_seconds: number | null;
  creator: {
    id: string;
    slug: string;
    artist_name: string;
    verification_status: Creator['verification_status'];
    location: string | null;
  } | null;
  /**
   * Media assets joined via `media_assets`. We pull image assets
   * with `visibility='public'` ordered by `sort_order` ascending
   * so the first row is the canonical cover.
   */
  media_assets?: Array<{
    id: string;
    public_url: string | null;
    alt_text: string | null;
    asset_type: MediaAsset['asset_type'];
    visibility: MediaAsset['visibility'];
    sort_order: number | null;
  }>;
}

/**
 * PostgREST select fragment that brings cover_media + saved_count +
 * hero-media fields along for the ride. Used by every public-facing
 * query that needs to render a Channel surface (gallery card, stage
 * frame, work-viewer cover).
 */
const DISCOVERY_SELECT =
  'id, slug, title, subtitle, medium, published_at, saved_count, ' +
  'hero_media_url, hero_media_type, hero_aspect, hero_fit_mode, hero_poster_url, ' +
  'snippet_url, snippet_start_seconds, snippet_end_seconds, ' +
  'creator:creators!inner(id, slug, artist_name, verification_status, location), ' +
  'media_assets(id, public_url, alt_text, asset_type, visibility, sort_order)';

function toDiscoveryItem(row: DiscoveryRow): DiscoveryItem | null {
  if (!row.creator) return null;

  const cover = pickCover(row.media_assets ?? []);

  return {
    work: {
      id: row.id,
      slug: row.slug,
      title: row.title,
      subtitle: row.subtitle,
      medium: row.medium,
      published_at: row.published_at,
      saved_count: row.saved_count ?? 0,
      hero_media_url: row.hero_media_url,
      hero_media_type: row.hero_media_type,
      hero_aspect: row.hero_aspect,
      hero_fit_mode: row.hero_fit_mode,
      hero_poster_url: row.hero_poster_url,
      snippet_url: row.snippet_url,
      snippet_start_seconds: row.snippet_start_seconds,
      snippet_end_seconds: row.snippet_end_seconds,
    },
    creator: row.creator,
    cover_media: cover,
  };
}

/** First public image asset (ordered by sort_order), or null. */
function pickCover(
  assets: NonNullable<DiscoveryRow['media_assets']>,
): DiscoveryItem['cover_media'] {
  const images = assets
    .filter(
      (a) =>
        a.asset_type === 'image' &&
        a.visibility === 'public' &&
        typeof a.public_url === 'string' &&
        a.public_url.length > 0,
    )
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const first = images[0];
  if (!first || !first.public_url) return null;
  return {
    id: first.id,
    public_url: first.public_url,
    alt_text: first.alt_text,
  };
}

/**
 * Returns all works owned by the given creator regardless of
 * status — used by `/app/works` for the creator's own list.
 * RLS enforces "creator owns this row" so this call only ever
 * returns the caller's own drafts + published rows.
 */
export async function getWorksByCreator(
  client: Client,
  args: { creator_id: string; limit?: number },
): Promise<Work[]> {
  const { data, error } = await client
    .from('works')
    .select('*')
    .eq('creator_id', args.creator_id)
    .order('updated_at', { ascending: false })
    .limit(args.limit ?? 50);
  if (error) throw error;
  return (data ?? []) as unknown as Work[];
}

/**
 * Admin review-queue row: a work plus the bits an admin needs to
 * moderate it — creator identity, cover thumbnail, story excerpt,
 * and the position-0 Journey note. Admin RLS (`works_admin_all`)
 * lets this read every status.
 */
export interface WorkReviewItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  medium: Work['medium'];
  status: Work['status'];
  story: string | null;
  admin_review_note: string | null;
  created_at: string | null;
  published_at: string | null;
  creator: { id: string; slug: string; artist_name: string } | null;
  cover: DiscoveryItem['cover_media'];
  journeyNote: string | null;
}

const REVIEW_SELECT =
  'id, slug, title, subtitle, medium, status, story, admin_review_note, ' +
  'created_at, published_at, ' +
  'creator:creators!inner(id, slug, artist_name), ' +
  'media_assets(id, public_url, alt_text, asset_type, visibility, sort_order), ' +
  'journeys(is_public, journey_items(position, type, payload))';

interface ReviewRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  medium: Work['medium'];
  status: Work['status'];
  story: string | null;
  admin_review_note: string | null;
  created_at: string | null;
  published_at: string | null;
  creator: { id: string; slug: string; artist_name: string } | null;
  media_assets?: NonNullable<DiscoveryRow['media_assets']>;
  journeys?:
    | Array<{ is_public: boolean; journey_items?: JourneyItemRow[] }>
    | { is_public: boolean; journey_items?: JourneyItemRow[] }
    | null;
}

interface JourneyItemRow {
  position: number | null;
  type: string;
  payload: { headline?: string | null; body?: string | null } | null;
}

/** Pull the position-0 text Journey note body, if any. */
function pickJourneyNote(journeys: ReviewRow['journeys']): string | null {
  if (!journeys) return null;
  const list = Array.isArray(journeys) ? journeys : [journeys];
  for (const j of list) {
    const items = j.journey_items ?? [];
    const first = items.find((i) => (i.position ?? 0) === 0 && i.type === 'text');
    const body = first?.payload?.body?.trim();
    if (body) return body;
  }
  return null;
}

/**
 * Works for the `/admin/works` moderation queue. Defaults to the
 * `submitted` review queue; pass `statuses` to also surface live
 * works (published / featured) for feature / remove actions.
 */
export async function getWorksForReview(
  client: Client,
  {
    statuses = ['submitted'],
    limit = 100,
  }: { statuses?: Work['status'][]; limit?: number } = {},
): Promise<WorkReviewItem[]> {
  const { data, error } = await client
    .from('works')
    .select(REVIEW_SELECT)
    .in('status', statuses as unknown as string[])
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;

  return ((data ?? []) as unknown as ReviewRow[]).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    medium: row.medium,
    status: row.status,
    story: row.story,
    admin_review_note: row.admin_review_note,
    created_at: row.created_at,
    published_at: row.published_at,
    creator: row.creator,
    cover: pickCover(row.media_assets ?? []),
    journeyNote: pickJourneyNote(row.journeys),
  }));
}

/**
 * Returns published works ordered by published_at desc.
 * RLS ensures non-admins only see status in {'published','featured'}.
 */
export async function getPublishedWorks(
  client: Client,
  { limit = 24, cursor = null }: PageArgs = {},
): Promise<Work[]> {
  let q = client
    .from('works')
    .select('*')
    .in('status', ['published', 'featured'])
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);

  if (cursor) {
    q = q.lt('published_at', cursor);
  }

  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as unknown as Work[];
}

/**
 * Get a public work by `(creator_slug, work_slug)`. Returns null if not found
 * or not visible to the caller.
 */
export async function getWorkBySlugs(
  client: Client,
  args: { creator_slug: string; work_slug: string },
): Promise<Work | null> {
  // TODO: replace with a proper join via a view or RPC once database.types are generated.
  const { data: creator, error: creatorErr } = await client
    .from('creators')
    .select('id')
    .eq('slug', args.creator_slug)
    .maybeSingle();
  if (creatorErr) throw creatorErr;
  if (!creator) return null;

  const creatorId = (creator as { id: string }).id;

  const { data, error } = await client
    .from('works')
    .select('*')
    .eq('creator_id', creatorId)
    .eq('slug', args.work_slug)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as unknown as Work | null;
}

/**
 * Discovery feed: published + featured works, joined with their creator,
 * ordered most-recent first. RLS filters drafts and non-curated creators.
 *
 * Optional `medium` filters the result set to a single medium. The
 * `Listen / Look / Attend` modules on the editorial Channel use this:
 *
 *   - `Music`       → `medium: 'music'`
 *   - `Visual Art`  → `medium: 'visual_art'`
 *   - `Other`       → `medium: 'other', mediumIsOtherBucket: true` —
 *                     returns *everything except* music and visual_art
 */
export async function getDiscoveryItems(
  client: Client,
  { limit = 24, cursor = null, medium, mediumIsOtherBucket = false }: PageArgs = {},
): Promise<DiscoveryItem[]> {
  let q = client
    .from('works')
    .select(DISCOVERY_SELECT)
    .in('status', VISIBLE_WORK_STATUSES as unknown as string[])
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);

  if (medium) {
    if (mediumIsOtherBucket) {
      q = q.not('medium', 'in', '(music,visual_art)');
    } else {
      q = q.eq('medium', medium);
    }
  }

  if (cursor) q = q.lt('published_at', cursor);

  const { data, error } = await q;
  if (error) throw error;

  return ((data ?? []) as unknown as DiscoveryRow[])
    .map(toDiscoveryItem)
    .filter((x): x is DiscoveryItem => x !== null);
}

/**
 * Editorial Channel — the single "hero" work for the top of /app/discover.
 *
 * Preference order:
 *   1. Most recently `published_at` work with status `'featured'`.
 *   2. Otherwise, most recently published.
 *   3. Otherwise, `null` (the Discover page renders a quiet placeholder).
 */
export async function getHeroWork(client: Client): Promise<DiscoveryItem | null> {
  const tryStatus = async (status: Work['status']): Promise<DiscoveryItem | null> => {
    const { data, error } = await client
      .from('works')
      .select(DISCOVERY_SELECT)
      .eq('status', status)
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(1);
    if (error) throw error;
    const row = (data ?? [])[0] as unknown as DiscoveryRow | undefined;
    return row ? toDiscoveryItem(row) : null;
  };

  return (await tryStatus('featured')) ?? (await tryStatus('published'));
}

/**
 * Slug-only work detail lookup — used by `/app/work/[workSlug]`.
 *
 * The schema enforces `unique (creator_id, slug)` but not global
 * uniqueness on `slug` alone, so two creators can each own a work
 * named `the-channel`. This helper:
 *
 *   - Returns the unique match when exactly one visible work has
 *     the slug.
 *   - Returns `null` when zero matches OR when the slug is
 *     ambiguous (multiple visible works share it). Callers
 *     (typically the route handler) render notFound() and let the
 *     creator-prefixed public URL `/works/[creator]/[slug]` be the
 *     fallback.
 *
 * When `/app/create`'s publish action lands in Phase 5, it will
 * additionally check against this slug at publish time so we can
 * warn the creator before introducing an ambiguity.
 */
export async function getWorkDetailBySlug(
  client: Client,
  args: { work_slug: string },
): Promise<{
  work: Work;
  creator: Creator;
  edition: Edition | null;
  cover: Pick<MediaAsset, 'id' | 'public_url' | 'alt_text'> | null;
} | null> {
  const { data, error } = await client
    .from('works')
    .select(
      '*, creator:creators!inner(*), editions(*), ' +
        'media_assets(id, public_url, alt_text, asset_type, visibility, sort_order)',
    )
    .eq('slug', args.work_slug)
    .in('status', VISIBLE_WORK_STATUSES as unknown as string[])
    .limit(2);
  if (error) throw error;

  type Row = Work & {
    creator: Creator;
    editions?: Edition[];
    media_assets?: Array<{
      id: string;
      public_url: string | null;
      alt_text: string | null;
      asset_type: MediaAsset['asset_type'];
      visibility: MediaAsset['visibility'];
      sort_order: number | null;
    }>;
  };
  const rows = (data ?? []) as unknown as Row[];

  if (rows.length !== 1) return null; // 0 = no match; 2+ = ambiguous slug

  const row: Row = rows[0]!;
  const editions = row.editions ?? [];
  const activeEdition = editions.find((e) => e.is_active) ?? null;
  const cover = pickCover(row.media_assets ?? []);

  // Strip the joined fields off the Work we hand back so the
  // returned shape matches the strict Work schema.
  const {
    creator,
    editions: _editions,
    media_assets: _media_assets,
    ...workOnly
  } = row;
  const work = workOnly as Work;

  return { work, creator, edition: activeEdition, cover };
}

/**
 * Channel gallery query — the workhorse for `/app/discover`.
 *
 * Returns published / featured works ordered by `mode`, optionally
 * filtered by `vertical`, and optionally suppressed against the
 * caller's `work_signals` rows.
 *
 * Pagination uses a string cursor whose format depends on `mode`:
 *
 *   newest  → cursor = `published_at` of the last seen row
 *   popular → cursor = `<saved_count>:<published_at>` so ties on
 *             count are still deterministic
 *   local   → handled by the caller as a coming-soon stub; this
 *             function still returns sensible results (treats local
 *             as `newest` until geolocation ships).
 *
 * `vertical` maps to one-or-more DB `work_medium` values via
 * `verticalToDbMedium()`. `null` means "all content types".
 */
export async function getChannelItems(
  client: Client,
  args: ChannelQueryArgs,
): Promise<DiscoveryItem[]> {
  const { mode, vertical, limit = 24, cursor = null, profile_id = null } = args;

  // Suppression: resolve which (work, creator_id, medium) rows are
  // off-limits BEFORE the main query so we can short-circuit them in
  // the .in() filters. Cheaper than a NOT EXISTS join because we get
  // small, well-indexed result sets back from `work_signals`.
  const suppressed = await resolveSuppression(client, profile_id);

  let q = client
    .from('works')
    .select(DISCOVERY_SELECT)
    .in('status', VISIBLE_WORK_STATUSES as unknown as string[])
    .limit(limit);

  if (vertical) {
    const mediums = verticalToDbMedium(vertical);
    q = q.in('medium', mediums as unknown as string[]);
  }

  if (suppressed.workIds.length > 0) {
    q = q.not('id', 'in', `(${suppressed.workIds.join(',')})`);
  }
  if (suppressed.creatorIds.length > 0) {
    q = q.not('creator_id', 'in', `(${suppressed.creatorIds.join(',')})`);
  }
  if (suppressed.mediums.length > 0) {
    q = q.not('medium', 'in', `(${suppressed.mediums.join(',')})`);
  }

  if (mode === 'popular') {
    q = q
      .order('saved_count', { ascending: false })
      .order('published_at', { ascending: false, nullsFirst: false });
    if (cursor) {
      const parsed = parsePopularCursor(cursor);
      if (parsed) {
        // Strict tie-breaker on (saved_count, published_at). PostgREST
        // does not support row-wise lexicographic compares so we
        // approximate with "saved_count < c.saved_count OR
        // (saved_count = c.saved_count AND published_at < c.published_at)"
        // by sending two predicates that together prune the page.
        q = q.or(
          `saved_count.lt.${parsed.savedCount},and(saved_count.eq.${parsed.savedCount},published_at.lt.${parsed.publishedAt})`,
        );
      }
    }
  } else {
    // newest + local both fall to "most recent first" for now.
    q = q.order('published_at', { ascending: false, nullsFirst: false });
    if (cursor) q = q.lt('published_at', cursor);
  }

  const { data, error } = await q;
  if (error) throw error;

  return ((data ?? []) as unknown as DiscoveryRow[])
    .map(toDiscoveryItem)
    .filter((x): x is DiscoveryItem => x !== null);
}

/**
 * Returns the prev/next neighbours of a work within the current
 * Channel result window. Used by the Work Viewer's vertical snap
 * navigation so the user can move through the same window of works
 * they were browsing in the gallery.
 *
 * Implementation: rerun `getChannelItems` (it's already cheap and
 * RLS-respecting), then find the focused work + its siblings in
 * memory. Returns slugs because that's what the viewer needs to
 * navigate.
 */
export async function getChannelNeighbours(
  client: Client,
  args: ChannelQueryArgs & { focusSlug: string },
): Promise<{
  prevSlug: string | null;
  nextSlug: string | null;
  windowSlugs: string[];
}> {
  const items = await getChannelItems(client, {
    ...args,
    // Pull a roomy window so the user can scroll a fair distance
    // before hitting the end.
    limit: Math.max(args.limit ?? 24, 48),
  });
  const slugs = items.map((i) => i.work.slug);
  const idx = slugs.indexOf(args.focusSlug);
  if (idx < 0) {
    return { prevSlug: null, nextSlug: null, windowSlugs: slugs };
  }
  return {
    prevSlug: idx > 0 ? slugs[idx - 1]! : null,
    nextSlug: idx < slugs.length - 1 ? slugs[idx + 1]! : null,
    windowSlugs: slugs,
  };
}

interface SuppressionSet {
  workIds: string[];
  creatorIds: string[];
  mediums: string[];
}

async function resolveSuppression(
  client: Client,
  profile_id: string | null,
): Promise<SuppressionSet> {
  const empty: SuppressionSet = { workIds: [], creatorIds: [], mediums: [] };
  if (!profile_id) return empty;

  // Fetch all suppression signals in one round-trip. RLS already
  // scopes to the caller's profile.
  const { data, error } = await client
    .from('work_signals')
    .select(
      'work_id, signal_type, work:works!inner(id, creator_id, medium)',
    )
    .in('signal_type', [
      'dismissed',
      'not_interested_artist',
      'not_interested_type',
    ]);
  if (error) return empty; // fail-open — suppression is best-effort

  type Row = {
    work_id: string;
    signal_type:
      | 'dismissed'
      | 'not_interested_artist'
      | 'not_interested_type';
    work: { id: string; creator_id: string; medium: string } | null;
  };
  const workIds = new Set<string>();
  const creatorIds = new Set<string>();
  const mediums = new Set<string>();
  for (const r of (data ?? []) as unknown as Row[]) {
    if (r.signal_type === 'dismissed') {
      workIds.add(r.work_id);
    } else if (r.work) {
      if (r.signal_type === 'not_interested_artist') {
        creatorIds.add(r.work.creator_id);
      } else if (r.signal_type === 'not_interested_type') {
        mediums.add(r.work.medium);
      }
    }
  }
  return {
    workIds: [...workIds],
    creatorIds: [...creatorIds],
    mediums: [...mediums],
  };
}

function parsePopularCursor(
  cursor: string,
): { savedCount: number; publishedAt: string } | null {
  const [count, ts] = cursor.split(':');
  if (!count || !ts) return null;
  const n = Number.parseInt(count, 10);
  if (!Number.isFinite(n)) return null;
  return { savedCount: n, publishedAt: ts };
}

/**
 * Encode a cursor for the next page from the last returned item.
 * Mode-aware so callers don't need to know the cursor format.
 */
export function encodeChannelCursor(
  mode: ChannelDiscoveryMode,
  last: { published_at: string | null; saved_count?: number | null },
): string | null {
  if (!last.published_at) return null;
  if (mode === 'popular') {
    return `${last.saved_count ?? 0}:${last.published_at}`;
  }
  return last.published_at;
}

/**
 * Full work detail page composite: work + creator + active edition.
 * Two round trips so PostgREST FK inference stays simple.
 */
export async function getWorkDetail(
  client: Client,
  args: { creator_slug: string; work_slug: string },
): Promise<{ work: Work; creator: Creator; edition: Edition | null } | null> {
  const { data: creator, error: ce } = await client
    .from('creators')
    .select('*')
    .eq('slug', args.creator_slug)
    .maybeSingle();
  if (ce) throw ce;
  if (!creator) return null;

  const c = creator as unknown as Creator;

  const { data: workRow, error: we } = await client
    .from('works')
    .select('*, editions(*)')
    .eq('creator_id', c.id)
    .eq('slug', args.work_slug)
    .maybeSingle();
  if (we) throw we;
  if (!workRow) return null;

  const row = workRow as unknown as Work & { editions?: Edition[] };
  const editions = row.editions ?? [];
  const activeEdition = editions.find((e) => e.is_active) ?? null;

  // strip the embedded array off the work object we return
  const work: Work = { ...row };
  delete (work as { editions?: Edition[] }).editions;

  return { work, creator: c, edition: activeEdition };
}
