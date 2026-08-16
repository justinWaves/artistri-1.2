import type { Creator, Work } from '@artistri/schemas';
import type { DiscoveryItem } from '@artistri/types';
import type { ArtistriSupabaseClient } from '../supabase-server';

type Client = ArtistriSupabaseClient;

const VISIBLE_WORK_STATUSES = ['published', 'featured'] as const;

interface CollectedRow {
  collected_at: string;
  credit_cost: number;
  work: {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    medium: Work['medium'];
    status: Work['status'];
    published_at: string | null;
    saved_count: number | null;
    creator: {
      id: string;
      slug: string;
      artist_name: string;
      verification_status: Creator['verification_status'];
    } | null;
  } | null;
}

/**
 * Returns the *collected* library — distinct from saved. RLS scopes
 * the result to the current profile via `collected_works_self_read`.
 *
 * Drops rows whose parent work has been archived/removed so the
 * library does not render dead links.
 */
export async function getMyCollectedWorks(
  client: Client,
  { limit = 24 }: { limit?: number } = {},
): Promise<DiscoveryItem[]> {
  const { data, error } = await client
    .from('collected_works')
    .select(
      'collected_at, credit_cost, work:works!inner(id, slug, title, subtitle, medium, status, published_at, saved_count, creator:creators!inner(id, slug, artist_name, verification_status))',
    )
    .order('collected_at', { ascending: false })
    .limit(limit);
  if (error) throw error;

  return ((data ?? []) as unknown as CollectedRow[])
    .map((row) => row.work)
    .filter(
      (w): w is NonNullable<CollectedRow['work']> =>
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
        saved_count: w.saved_count ?? 0,
      },
      creator: w.creator!,
      cover_media: null,
    }));
}

/** Cheap "have I collected this work" probe. */
export async function isWorkCollectedByMe(
  client: Client,
  args: { work_id: string },
): Promise<boolean> {
  const { data, error } = await client
    .from('collected_works')
    .select('id')
    .eq('work_id', args.work_id)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

/** How many works the current profile has collected. */
export async function countMyCollectedWorks(client: Client): Promise<number> {
  const { count, error } = await client
    .from('collected_works')
    .select('id', { count: 'exact', head: true });
  if (error) throw error;
  return count ?? 0;
}
