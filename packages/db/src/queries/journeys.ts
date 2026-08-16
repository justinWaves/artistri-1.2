import type {
  Journey,
  JourneyItem,
  JourneyItemPayload,
} from '@artistri/schemas';
import { parseJourneyItemPayload } from '@artistri/schemas';
import type { ArtistriSupabaseClient } from '../supabase-server';

type Client = ArtistriSupabaseClient;

export interface JourneyView {
  journey: Pick<Journey, 'id' | 'work_id' | 'title' | 'is_public'>;
  items: Array<{
    id: string;
    position: number;
    type: JourneyItem['type'];
    payload: JourneyItemPayload;
  }>;
}

/**
 * Resolve a Journey for the given work slug. Returns null when no
 * Journey row exists yet (the Work Viewer just hides the strip),
 * or when the parent work is not visible.
 *
 * RLS handles the visibility check — `journeys_public_read` joins
 * back to `works.status in ('published','featured')`. Items
 * inherit visibility through `journey_items_public_read`.
 */
export async function getJourneyForWork(
  client: Client,
  args: { work_slug: string },
): Promise<JourneyView | null> {
  // Resolve work_id first because PostgREST FK inference does not
  // span `journeys → works → slug` ambiguity nicely.
  const { data: workRow, error: workErr } = await client
    .from('works')
    .select('id, status')
    .eq('slug', args.work_slug)
    .in('status', ['published', 'featured'] as unknown as string[])
    .limit(2);
  if (workErr) throw workErr;
  const rows = (workRow ?? []) as unknown as Array<{ id: string }>;
  if (rows.length !== 1) return null;
  const workId = rows[0]!.id;

  const { data: journeyRow, error: journeyErr } = await client
    .from('journeys')
    .select('id, work_id, title, is_public')
    .eq('work_id', workId)
    .eq('is_public', true)
    .maybeSingle();
  if (journeyErr) throw journeyErr;
  if (!journeyRow) return null;

  const journey = journeyRow as unknown as Pick<
    Journey,
    'id' | 'work_id' | 'title' | 'is_public'
  >;

  const { data: itemRows, error: itemErr } = await client
    .from('journey_items')
    .select('id, position, type, payload')
    .eq('journey_id', journey.id)
    .order('position', { ascending: true });
  if (itemErr) throw itemErr;

  type Row = {
    id: string;
    position: number;
    type: JourneyItem['type'];
    payload: Record<string, unknown> | null;
  };
  const items = ((itemRows ?? []) as unknown as Row[])
    .map((r) => {
      const payload = parseJourneyItemPayload({
        type: r.type,
        payload: r.payload ?? {},
      });
      if (!payload) return null;
      return {
        id: r.id,
        position: r.position,
        type: r.type,
        payload,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return { journey, items };
}
