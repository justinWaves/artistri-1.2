import type { Creator, Work } from '@artistri/schemas';
import type { DiscoveryItem } from '@artistri/types';
import type { ArtistriSupabaseClient } from '../supabase-server';

type Client = ArtistriSupabaseClient;

const VISIBLE_WORK_STATUSES = ['published', 'featured'] as const;

interface SavedRow {
  created_at: string;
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
}

/**
 * Returns the saved-works library for the *current* signed-in
 * profile. RLS policy `saved_works_self_read` already filters to
 * `auth.uid()` so we do not pass a profile id explicitly — the
 * `Client` MUST be the request-scoped `getSupabaseServer()`
 * client (not the service-role client) for this to work.
 *
 * Drops rows whose underlying work is no longer
 * published/featured (e.g. archived after the save) so the
 * library does not display dead links.
 */
export async function getMySavedWorks(
  client: Client,
  { limit = 24, medium }: { limit?: number; medium?: Work['medium'] } = {},
): Promise<DiscoveryItem[]> {
  let q = client
    .from('saved_works')
    .select(
      'created_at, work:works!inner(id, slug, title, subtitle, medium, status, published_at, creator:creators!inner(id, slug, artist_name, verification_status))',
    )
    .order('created_at', { ascending: false })
    .limit(limit);

  if (medium) {
    q = q.eq('work.medium', medium);
  }

  const { data, error } = await q;
  if (error) throw error;

  return ((data ?? []) as unknown as SavedRow[])
    .map((row) => row.work)
    .filter(
      (w): w is NonNullable<SavedRow['work']> =>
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
}

/**
 * Cheap "is this work saved by me" probe. Uses RLS, so the row is
 * only visible if the caller is the owner of that save.
 */
export async function isWorkSavedByMe(
  client: Client,
  args: { work_id: string },
): Promise<boolean> {
  const { data, error } = await client
    .from('saved_works')
    .select('id')
    .eq('work_id', args.work_id)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

/** How many works the current profile has saved. */
export async function countMySavedWorks(client: Client): Promise<number> {
  const { count, error } = await client
    .from('saved_works')
    .select('id', { count: 'exact', head: true });
  if (error) throw error;
  return count ?? 0;
}
