'use server';

import { revalidatePath } from 'next/cache';

import { requireAdmin } from '@/lib/auth/dashboard';
import {
  buildInviteSignupUrl,
  canonicalizeInviteCode,
  generateInviteCode,
} from '@/lib/invite/codes';
import {
  InviteDeleteInput,
  InviteStatusUpdateInput,
} from '@/lib/invite/schema';
import { getSupabaseServiceRole } from '@/lib/supabase/server';

import type { InviteActionState } from './action-state';

/**
 * Server actions for the admin Invite List surface.
 *
 * All actions:
 *
 *   1. Re-call `requireAdmin()` so direct POSTs cannot bypass the
 *      route layout guard (defence-in-depth — admin layout already
 *      gates the surface, but actions can be invoked from anywhere).
 *   2. Use the service-role client for writes — admins also have an
 *      RLS policy, but service-role keeps the trigger-driven status
 *      timestamp logic identical to the public intake action.
 *   3. `revalidatePath('/admin/invite-list')` after success so the
 *      list re-renders with fresh data without a full reload.
 *
 * # File contract
 *
 * Next.js 15 requires that every export from a `'use server'` file
 * is an async function. Constants (`IDLE_STATE`) and shared types
 * (`InviteActionState`) live in `./action-state.ts`.
 */

/**
 * Generic status mutation. The admin client invokes this with a
 * fresh `status` value; the table trigger
 * `early_invite_requests_sync_status_marks` keeps the
 * per-status timestamps in sync.
 */
export async function updateInviteStatus(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  await requireAdmin('/admin/invite-list');

  const parsed = InviteStatusUpdateInput.safeParse({
    id: formData.get('id'),
    status: formData.get('status'),
    last_admin_note: formData.get('last_admin_note') ?? null,
  });
  if (!parsed.success) {
    return {
      status: 'error',
      message: parsed.error.issues[0]?.message ?? 'Invalid input.',
    };
  }

  const supabase = getSupabaseServiceRole();
  const { error } = await supabase
    .from('early_invite_requests')
    .update({
      status: parsed.data.status,
      ...(parsed.data.last_admin_note === undefined
        ? {}
        : { last_admin_note: parsed.data.last_admin_note }),
    })
    .eq('id', parsed.data.id);

  if (error) {
    return { status: 'error', message: error.message };
  }

  revalidatePath('/admin/invite-list');
  return { status: 'success' };
}

export async function markInviteReviewed(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  formData.set('status', 'reviewed');
  return updateInviteStatus(_prev, formData);
}

/**
 * @deprecated Prefer {@link sendInvite}. Kept as an alias so older
 * menu paths keep working.
 */
export async function markInviteInvited(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  return sendInvite(_prev, formData);
}

export async function markInviteNew(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  formData.set('status', 'new');
  return updateInviteStatus(_prev, formData);
}

export async function archiveInvite(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  formData.set('status', 'archived');
  return updateInviteStatus(_prev, formData);
}

function appBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ||
    'http://localhost:3000'
  );
}

/**
 * Mint (or re-mint) an invite code, flip status → `invited`, clear
 * revoke. Returns the code + signup URL for clipboard.
 *
 * Refuses to mint over an already-redeemed row.
 */
export async function sendInvite(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  await requireAdmin('/admin/invite-list');

  const id = String(formData.get('id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { status: 'error', message: 'Invalid invite id.' };
  }

  const supabase = getSupabaseServiceRole();

  const { data: existing, error: probeError } = await supabase
    .from('early_invite_requests')
    .select('id, invite_code_redeemed_at')
    .eq('id', id)
    .maybeSingle();
  if (probeError) {
    return { status: 'error', message: probeError.message };
  }
  if (!existing) {
    return { status: 'error', message: 'Invite not found.' };
  }
  if ((existing as { invite_code_redeemed_at: string | null }).invite_code_redeemed_at) {
    return {
      status: 'error',
      message: 'This invite was already redeemed — cannot re-issue.',
    };
  }

  const issuedAt = new Date().toISOString();

  for (let attempt = 0; attempt < 5; attempt++) {
    const inviteCode = canonicalizeInviteCode(generateInviteCode());
    const { error } = await supabase
      .from('early_invite_requests')
      .update({
        status: 'invited',
        invite_code: inviteCode,
        invite_code_issued_at: issuedAt,
        invite_code_revoked_at: null,
      } as never)
      .eq('id', id);

    if (!error) {
      const inviteUrl = buildInviteSignupUrl(inviteCode, appBaseUrl());
      revalidatePath('/admin/invite-list');
      return {
        status: 'success',
        message: 'Invite ready',
        inviteCode,
        inviteUrl,
      };
    }

    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code: string }).code === '23505'
    ) {
      continue;
    }

    return { status: 'error', message: error.message };
  }

  return { status: 'error', message: 'Could not allocate a unique invite code.' };
}

/** Alias — same mint path as {@link sendInvite}. */
export async function resendInvite(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  return sendInvite(_prev, formData);
}

/**
 * Revoke the current invite code without deleting the lead.
 */
export async function revokeInvite(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  await requireAdmin('/admin/invite-list');

  const id = String(formData.get('id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { status: 'error', message: 'Invalid invite id.' };
  }

  const supabase = getSupabaseServiceRole();
  const { error } = await supabase
    .from('early_invite_requests')
    .update({
      invite_code_revoked_at: new Date().toISOString(),
    } as never)
    .eq('id', id);

  if (error) {
    return { status: 'error', message: error.message };
  }

  revalidatePath('/admin/invite-list');
  return { status: 'success', message: 'Invite revoked' };
}

export async function deleteInvite(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  await requireAdmin('/admin/invite-list');

  const parsed = InviteDeleteInput.safeParse({
    id: formData.get('id'),
  });
  if (!parsed.success) {
    return {
      status: 'error',
      message: parsed.error.issues[0]?.message ?? 'Invalid invite id.',
    };
  }

  const supabase = getSupabaseServiceRole();
  const { error } = await supabase
    .from('early_invite_requests')
    .delete()
    .eq('id', parsed.data.id);

  if (error) {
    return { status: 'error', message: error.message };
  }

  revalidatePath('/admin/invite-list');
  return { status: 'success' };
}
