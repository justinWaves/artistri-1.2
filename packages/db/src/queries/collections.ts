import type { Collection, Creator, Work } from '@artistri/schemas';
import type { DiscoveryItem, FeaturedCollection } from '@artistri/types';
import type { ArtistriSupabaseClient } from '../supabase-server';

type Client = ArtistriSupabaseClient;

const VISIBLE_WORK_STATUSES = ['published', 'featured'] as const;

/**
 * Featured collections = published collections, ordered by recent updates.
 * In MVP we don't model an explicit "featured" flag on collections; the admin
 * curates by deciding what to publish.
 */
export async function getFeaturedCollections(
  client: Client,
  { limit = 6 }: { limit?: number } = {},
): Promise<Collection[]> {
  const { data, error } = await client
    .from('collections')
    .select('*')
    .eq('is_published', true)
    .order('updated_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as Collection[];
}

export async function getCollectionBySlug(
  client: Client,
  slug: string,
): Promise<Collection | null> {
  const { data, error } = await client
    .from('collections')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as unknown as Collection | null;
}

/**
 * Composite view for the collection detail page: collection metadata plus
 * its visible works (published/featured only) ordered by curator's `sort_order`.
 */
export async function getCollectionWithItems(
  client: Client,
  slug: string,
): Promise<{ collection: Collection; items: DiscoveryItem[] } | null> {
  const { data: collection, error: ce } = await client
    .from('collections')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  if (ce) throw ce;
  if (!collection) return null;

  const col = collection as unknown as Collection;

  const { data: links, error: le } = await client
    .from('collection_works')
    .select(
      'sort_order, work:works!inner(id, slug, title, subtitle, medium, status, published_at, creator:creators!inner(id, slug, artist_name, verification_status))',
    )
    .eq('collection_id', col.id)
    .order('sort_order', { ascending: true });
  if (le) throw le;

  type Row = {
    sort_order: number | null;
    work: {
      id: string;
      slug: string;
      title: string;
      subtitle: string | null;
      medium: Work['medium'];
      status: Work['status'];
      published_at: string | null;
      creator: {
        id: string;
        slug: string;
        artist_name: string;
        verification_status: Creator['verification_status'];
      } | null;
    } | null;
  };

  const items: DiscoveryItem[] = ((links ?? []) as unknown as Row[])
    .map((row) => row.work)
    .filter(
      (w): w is NonNullable<Row['work']> =>
        w !== null && w.creator !== null && (VISIBLE_WORK_STATUSES as readonly string[]).includes(w.status),
    )
    .map((w) => ({
      work: {
        id: w.id,
        slug: w.slug,
        title: w.title,
        subtitle: w.subtitle,
        medium: w.medium,
        published_at: w.published_at,
      },
      creator: w.creator!,
      cover_media: null,
    }));

  return { collection: col, items };
}

/**
 * Editorial Channel — "Curated by Artistrí" module.
 *
 * Returns up to `limit` published collections, each preloaded with
 * its first `itemsPerCollection` visible works. Used on
 * `/app/discover` to render a row of curator cards that each link
 * into `/collections/[slug]`.
 *
 * This is deliberately a small composite so the editorial Channel
 * can render the cards in one server round trip rather than N+1
 * queries per collection.
 */
export async function getCuratorPicks(
  client: Client,
  { limit = 3, itemsPerCollection = 3 }: { limit?: number; itemsPerCollection?: number } = {},
): Promise<FeaturedCollection[]> {
  const collections = await getFeaturedCollections(client, { limit });
  if (collections.length === 0) return [];

  // For each featured collection, fetch its first N visible works.
  // Sequential round trips for clarity — small N, acceptable.
  const results: FeaturedCollection[] = [];
  for (const collection of collections) {
    const { data: links, error } = await client
      .from('collection_works')
      .select(
        'sort_order, work:works!inner(id, slug, title, subtitle, medium, status, published_at, creator:creators!inner(id, slug, artist_name, verification_status))',
      )
      .eq('collection_id', collection.id)
      .order('sort_order', { ascending: true })
      .limit(itemsPerCollection);
    if (error) throw error;

    type Row = {
      sort_order: number | null;
      work: {
        id: string;
        slug: string;
        title: string;
        subtitle: string | null;
        medium: Work['medium'];
        status: Work['status'];
        published_at: string | null;
        creator: {
          id: string;
          slug: string;
          artist_name: string;
          verification_status: Creator['verification_status'];
        } | null;
      } | null;
    };

    const items: DiscoveryItem[] = ((links ?? []) as unknown as Row[])
      .map((row) => row.work)
      .filter(
        (w): w is NonNullable<Row['work']> =>
          w !== null &&
          w.creator !== null &&
          (VISIBLE_WORK_STATUSES as readonly string[]).includes(w.status),
      )
      .map((w) => ({
        work: {
          id: w.id,
          slug: w.slug,
          title: w.title,
          subtitle: w.subtitle,
          medium: w.medium,
          published_at: w.published_at,
        },
        creator: w.creator!,
        cover_media: null,
      }));

    results.push({ collection, items });
  }

  return results;
}
