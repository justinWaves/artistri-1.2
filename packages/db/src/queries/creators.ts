import type { Creator, Work } from '@artistri/schemas';
import type { DiscoveryItem } from '@artistri/types';
import type { ArtistriSupabaseClient } from '../supabase-server';

type Client = ArtistriSupabaseClient;

const VISIBLE_WORK_STATUSES = ['published', 'featured'] as const;

export async function getCreatorBySlug(
  client: Client,
  slug: string,
): Promise<Creator | null> {
  const { data, error } = await client
    .from('creators')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as unknown as Creator | null;
}

export async function getCreatorByProfileId(
  client: Client,
  profileId: string,
): Promise<Creator | null> {
  const { data, error } = await client
    .from('creators')
    .select('*')
    .eq('profile_id', profileId)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as unknown as Creator | null;
}

/**
 * A creator profile + their visible works as discovery items. Returns null
 * if the creator slug is unknown or hidden by RLS (e.g. status='onboarded').
 */
export async function getCreatorWithWorks(
  client: Client,
  slug: string,
): Promise<{ creator: Creator; works: DiscoveryItem[] } | null> {
  const { data: creator, error: ce } = await client
    .from('creators')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (ce) throw ce;
  if (!creator) return null;

  const c = creator as unknown as Creator;

  const { data: rows, error: we } = await client
    .from('works')
    .select('id, slug, title, subtitle, medium, published_at')
    .eq('creator_id', c.id)
    .in('status', VISIBLE_WORK_STATUSES as unknown as string[])
    .order('published_at', { ascending: false, nullsFirst: false });
  if (we) throw we;

  type WorkRow = {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    medium: Work['medium'];
    published_at: string | null;
  };

  const works: DiscoveryItem[] = ((rows ?? []) as unknown as WorkRow[]).map((w) => ({
    work: {
      id: w.id,
      slug: w.slug,
      title: w.title,
      subtitle: w.subtitle,
      medium: w.medium,
      published_at: w.published_at,
    },
    creator: {
      id: c.id,
      slug: c.slug,
      artist_name: c.artist_name,
      verification_status: c.verification_status,
    },
    cover_media: null,
  }));

  return { creator: c, works };
}
