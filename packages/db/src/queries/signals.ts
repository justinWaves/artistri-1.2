import type { WorkSignalType } from '@artistri/schemas';
import type { ArtistriSupabaseClient } from '../supabase-server';

type Client = ArtistriSupabaseClient;

interface DismissedWorkSummary {
  work_id: string;
  signal_type: WorkSignalType;
  created_at: string;
}

/**
 * Returns the current profile's suppression signals — the rows
 * exposed to the user under Settings → Taste signals so they can
 * audit / unsuppress.
 *
 * RLS scopes to `auth.uid()` automatically via
 * `work_signals_self_read`.
 */
export async function getMyTasteSignals(
  client: Client,
  { limit = 200 }: { limit?: number } = {},
): Promise<DismissedWorkSummary[]> {
  const { data, error } = await client
    .from('work_signals')
    .select('work_id, signal_type, created_at')
    .in('signal_type', [
      'dismissed',
      'not_interested_artist',
      'not_interested_type',
    ])
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as DismissedWorkSummary[];
}

/**
 * Cheap "is this work dismissed by me" probe. Used by the Channel
 * suppression filter at the query layer — see
 * `works.getChannelItems()` for the bulk path.
 */
export async function isWorkSuppressedByMe(
  client: Client,
  args: { work_id: string },
): Promise<boolean> {
  const { data, error } = await client
    .from('work_signals')
    .select('id')
    .eq('work_id', args.work_id)
    .in('signal_type', [
      'dismissed',
      'not_interested_artist',
      'not_interested_type',
    ])
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}
