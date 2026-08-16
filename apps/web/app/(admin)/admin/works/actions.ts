'use server';

import { revalidatePath } from 'next/cache';
import {
  WorkReviewInputSchema,
  resolveWorkReviewTransition,
  type WorkReviewAction,
} from '@artistri/schemas';

import { requireAdmin } from '@/lib/auth/dashboard';
import { getSupabaseServiceRole } from '@/lib/supabase/server';

import type { WorkReviewActionState } from './works-review-state';

const SUCCESS_MESSAGE: Record<WorkReviewAction, string> = {
  approve: 'Published.',
  request_changes: 'Sent back to the creator as a draft.',
  feature: 'Featured.',
  unfeature: 'Unfeatured — still published.',
  remove: 'Removed.',
};

/**
 * Moderate a single work from `/admin/works`.
 *
 * Defence-in-depth: re-checks `requireAdmin` (the layout already
 * gates, but a direct POST shouldn't bypass it) and uses the
 * service-role client so the status write isn't blocked by the
 * creator-scoped `works_creator_update_drafts` policy.
 */
export async function reviewWork(
  _prev: WorkReviewActionState,
  formData: FormData,
): Promise<WorkReviewActionState> {
  await requireAdmin('/admin/works');

  const parsed = WorkReviewInputSchema.safeParse({
    work_id: formData.get('work_id'),
    action: formData.get('action'),
    note: (formData.get('note') as string | null) ?? undefined,
  });
  if (!parsed.success) {
    return {
      status: 'error',
      message: parsed.error.issues[0]?.message ?? 'Invalid review action.',
    };
  }

  const { work_id, action, note } = parsed.data;
  const supabase = getSupabaseServiceRole();

  const { data: current, error: probeError } = await supabase
    .from('works')
    .select('id, slug, status, published_at')
    .eq('id', work_id)
    .maybeSingle();
  if (probeError) return { status: 'error', message: probeError.message };
  if (!current) return { status: 'error', message: 'Work not found.' };

  const row = current as {
    id: string;
    slug: string;
    status: Parameters<typeof resolveWorkReviewTransition>[1];
    published_at: string | null;
  };

  const transition = resolveWorkReviewTransition(action, row.status);
  if (!transition.ok) {
    return {
      status: 'error',
      message: `Cannot ${action.replace('_', ' ')} a ${row.status} work.`,
    };
  }

  const nowIso = new Date().toISOString();
  const update: Record<string, unknown> = {
    status: transition.nextStatus,
    admin_reviewed_at: nowIso,
  };
  if (transition.stampPublishedAt && !row.published_at) {
    update.published_at = nowIso;
  }
  if (action === 'request_changes') {
    update.admin_review_note = note?.trim() || null;
  }

  const { error: updateError } = await supabase
    .from('works')
    .update(update as never)
    .eq('id', row.id);
  if (updateError) return { status: 'error', message: updateError.message };

  revalidatePath('/admin/works');

  return { status: 'success', message: SUCCESS_MESSAGE[action] };
}
