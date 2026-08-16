'use server';

import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
  canAccessAdmin,
  canManageAdminRoster,
  type UserRole,
} from '@artistri/auth';
import { parseBirthdayFromForm } from '@/lib/admin/birthday';
import { isMissingStructuredProfileColumnsError } from '@/lib/admin/profile-schema-compat';
import { isValidE164, normalizePhoneToE164 } from '@/lib/admin/phone-format';
import { getAuthContext } from '@/lib/auth/session';
import { getSupabaseServiceRole } from '@/lib/supabase/server';
import {
  countAdmins,
  countSuperAdmins,
} from '@/lib/admin/staff-queries';

/**
 * Admin staff server actions.
 *
 * Access tiers:
 *   - Any admin (`admin` | `super_admin`) may edit **their own**
 *     profile fields + rotate **their own** password (via
 *     `/admin/settings` or matching row actions).
 *   - Only `super_admin` may add/remove admins, change anyone's
 *     platform role (`admin` ↔ `super_admin`), rotate another
 *     user's password, or edit another user's profile from the
 *     Staff tool.
 *
 * Platform safety:
 *   - Cannot remove the last remaining admin-or-super_admin row.
 *   - Cannot remove or demote the last remaining `super_admin`.
 *   - Cannot remove yourself.
 */

const STAFF_PATH = '/admin/staff';
const SETTINGS_PATH = '/admin/settings';
const MIN_PASSWORD_LENGTH = 12;

export type StaffActionResult =
  | { ok: true; message?: string; generatedPassword?: string }
  | { ok: false; message: string };

async function requireSignedAdmin(): Promise<
  | { ok: true; viewerId: string; role: UserRole }
  | { ok: false; result: StaffActionResult }
> {
  const auth = await getAuthContext();
  if (!auth.profile_id) {
    return { ok: false, result: { ok: false, message: 'Not signed in.' } };
  }
  if (!canAccessAdmin(auth.role)) {
    return { ok: false, result: { ok: false, message: 'Admin role required.' } };
  }
  return { ok: true, viewerId: auth.profile_id, role: auth.role };
}

async function requireSuperAdminActor(): Promise<
  { ok: true; viewerId: string } | { ok: false; result: StaffActionResult }
> {
  const gate = await requireSignedAdmin();
  if (!gate.ok) return gate;
  if (!canManageAdminRoster(gate.role)) {
    return {
      ok: false,
      result: { ok: false, message: 'Super admin role required for this action.' },
    };
  }
  return { ok: true, viewerId: gate.viewerId };
}

/** Caller may touch `targetId` profile fields when self or super_admin. */
async function assertCanEditProfileTarget(targetId: string): Promise<
  | { ok: true; viewerId: string }
  | { ok: false; result: StaffActionResult }
> {
  const gate = await requireSignedAdmin();
  if (!gate.ok) return gate;
  if (targetId === gate.viewerId) return { ok: true, viewerId: gate.viewerId };
  if (!canManageAdminRoster(gate.role)) {
    return {
      ok: false,
      result: { ok: false, message: 'Only super admins can edit other staff profiles.' },
    };
  }
  return { ok: true, viewerId: gate.viewerId };
}

/** Caller may rotate password for `targetId` when self or super_admin. */
async function assertCanRotatePasswordTarget(targetId: string): Promise<
  | { ok: true; viewerId: string }
  | { ok: false; result: StaffActionResult }
> {
  return assertCanEditProfileTarget(targetId);
}

function generateStrongPassword(): string {
  return randomBytes(24).toString('base64url');
}

function revalidateStaffSurfaces() {
  revalidatePath(STAFF_PATH);
  revalidatePath(SETTINGS_PATH);
}

/* -------------------------------------------------------------------------- */
/* Add admin (super_admin only)                                               */
/* -------------------------------------------------------------------------- */

const AddAdminInput = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  firstName: z.string().trim().min(1, 'First name is required.').max(100),
  lastName: z.string().trim().min(1, 'Last name is required.').max(100),
  title: z.preprocess(
    (v) => (typeof v === 'string' && v.trim().length === 0 ? undefined : v),
    z.string().trim().max(120).optional(),
  ),
  password: z.preprocess(
    (v) => (typeof v === 'string' && v.trim().length === 0 ? undefined : v),
    z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
      .max(200, 'Password is too long.')
      .optional(),
  ),
});

export async function addAdminAction(
  _prev: StaffActionResult,
  formData: FormData,
): Promise<StaffActionResult> {
  const guard = await requireSuperAdminActor();
  if (!guard.ok) return guard.result;

  const parsed = AddAdminInput.safeParse({
    email: formData.get('email'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    title: formData.get('title') ?? undefined,
    password: formData.get('password') ?? undefined,
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }

  const { email, firstName, lastName, title } = parsed.data;
  const password = parsed.data.password ?? generateStrongPassword();

  const supabase = getSupabaseServiceRole();

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      first_name: firstName,
      last_name: lastName,
    },
  });
  if (error) {
    return { ok: false, message: `Could not create user: ${error.message}` };
  }
  if (!data.user) {
    return { ok: false, message: 'Supabase did not return a user.' };
  }
  const userId = data.user.id;

  let upsertError = (
    await supabase.from('profiles').upsert(
      {
        id: userId,
        email,
        first_name: firstName,
        last_name: lastName,
        title: title ?? null,
        role: 'admin',
      },
      { onConflict: 'id' },
    )
  ).error;

  let usedLegacyProfileUpsert = false;
  if (upsertError && isMissingStructuredProfileColumnsError(upsertError.message)) {
    usedLegacyProfileUpsert = true;
    upsertError = (
      await supabase.from('profiles').upsert(
        {
          id: userId,
          email,
          display_name: `${firstName} ${lastName}`.trim(),
          role: 'admin',
        },
        { onConflict: 'id' },
      )
    ).error;
  }

  if (upsertError) {
    return {
      ok: false,
      message: `Created auth user but could not promote profile: ${upsertError.message}`,
    };
  }

  revalidateStaffSurfaces();
  const label = `${firstName} ${lastName}`.trim();
  const titleNote =
    usedLegacyProfileUpsert && title
      ? ' Title will apply after migration 0002_profiles_staff_identity_fields.sql is applied.'
      : '';
  return {
    ok: true,
    message: `${label} (${email}) added as admin.${titleNote}`,
    generatedPassword: password,
  };
}

/* -------------------------------------------------------------------------- */
/* Update profile                                                             */
/* -------------------------------------------------------------------------- */

const UpdateProfileInput = z.object({
  targetId: z.string().uuid('Invalid target id.'),
  firstName: z.string().trim().min(1, 'First name is required.').max(100),
  lastName: z.string().trim().min(1, 'Last name is required.').max(100),
  title: z.preprocess(
    (v) => (typeof v === 'string' && v.trim().length === 0 ? undefined : v),
    z.string().trim().max(120).optional(),
  ),
  avatarUrl: z.preprocess(
    (v) => (typeof v === 'string' && v.trim().length === 0 ? undefined : v),
    z.string().trim().url('Avatar URL must be a valid URL.').optional(),
  ),
});

function explainProfileColumnError(message: string): string {
  const m = message.toLowerCase();
  if (
    m.includes('birthday') ||
    m.includes('phone') ||
    m.includes('schema cache') ||
    m.includes('could not find') ||
    m.includes('column')
  ) {
    return `${message} — If this mentions a missing column or schema cache, apply Supabase migration \`0002_profiles_staff_identity_fields.sql\`, then retry.`;
  }
  return message;
}

export async function updateAdminProfileAction(
  _prev: StaffActionResult,
  formData: FormData,
): Promise<StaffActionResult> {
  const parsedIn = UpdateProfileInput.safeParse({
    targetId: formData.get('targetId'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    title: formData.get('title') ?? undefined,
    avatarUrl: formData.get('avatarUrl') ?? undefined,
  });
  if (!parsedIn.success) {
    return { ok: false, message: parsedIn.error.issues[0]?.message ?? 'Invalid input.' };
  }

  const birthdayParsed = parseBirthdayFromForm(formData.get('birthday'));
  if (birthdayParsed === 'invalid') {
    return {
      ok: false,
      message: 'Enter a valid birthday using the date picker (YYYY-MM-DD).',
    };
  }

  const phoneRaw = formData.get('phone');
  const phoneStr = typeof phoneRaw === 'string' ? phoneRaw.trim() : '';
  let phoneNormalized: string | null;
  if (!phoneStr) {
    phoneNormalized = null;
  } else {
    const n = normalizePhoneToE164(phoneStr);
    if (!n || !isValidE164(n)) {
      return {
        ok: false,
        message:
          'Enter a complete phone number as +1 (555) 555-0100 (10 digits after +1), or another country in E.164 (+country…).',
      };
    }
    phoneNormalized = n;
  }

  const { targetId, firstName, lastName, title, avatarUrl } = parsedIn.data;

  const guard = await assertCanEditProfileTarget(targetId);
  if (!guard.ok) return guard.result;

  const supabase = getSupabaseServiceRole();
  const modernPayload = {
    first_name: firstName,
    last_name: lastName,
    title: title ?? null,
    birthday: birthdayParsed ?? null,
    phone: phoneNormalized,
    avatar_url: avatarUrl ?? null,
  };

  let { error } = await supabase.from('profiles').update(modernPayload).eq('id', targetId);

  if (error && isMissingStructuredProfileColumnsError(error.message)) {
    const display_name = `${firstName} ${lastName}`.trim();
    ({ error } = await supabase
      .from('profiles')
      .update({
        display_name,
        avatar_url: avatarUrl ?? null,
      })
      .eq('id', targetId));

    if (!error) {
      revalidateStaffSurfaces();
      const extra =
        title || birthdayParsed || phoneNormalized
          ? ' Title, birthday, and phone are stored after migration 0002_profiles_staff_identity_fields.sql is applied.'
          : '';
      return { ok: true, message: `Profile updated.${extra}` };
    }
  }

  if (error) {
    return {
      ok: false,
      message: `Could not update profile: ${explainProfileColumnError(error.message)}`,
    };
  }

  revalidateStaffSurfaces();
  return { ok: true, message: 'Profile updated.' };
}

/* -------------------------------------------------------------------------- */
/* Change password                                                            */
/* -------------------------------------------------------------------------- */

const ChangePasswordInput = z.object({
  targetId: z.string().uuid('Invalid target id.'),
  password: z.preprocess(
    (v) => (typeof v === 'string' && v.trim().length === 0 ? undefined : v),
    z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
      .max(200, 'Password is too long.')
      .optional(),
  ),
});

export async function changeAdminPasswordAction(
  _prev: StaffActionResult,
  formData: FormData,
): Promise<StaffActionResult> {
  const parsed = ChangePasswordInput.safeParse({
    targetId: formData.get('targetId'),
    password: formData.get('password') ?? undefined,
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }
  const { targetId } = parsed.data;

  const guard = await assertCanRotatePasswordTarget(targetId);
  if (!guard.ok) return guard.result;

  const password = parsed.data.password ?? generateStrongPassword();

  const supabase = getSupabaseServiceRole();
  const { error } = await supabase.auth.admin.updateUserById(targetId, { password });
  if (error) {
    return { ok: false, message: `Could not rotate password: ${error.message}` };
  }

  revalidateStaffSurfaces();
  return {
    ok: true,
    message:
      targetId === guard.viewerId
        ? 'Your password was rotated. Use the new value next time you sign in.'
        : 'Password rotated. Forward the new value via a secure channel.',
    generatedPassword: password,
  };
}

/* -------------------------------------------------------------------------- */
/* Change platform role (super_admin only)                                    */
/* -------------------------------------------------------------------------- */

const ChangeRoleInput = z.object({
  targetId: z.string().uuid('Invalid target id.'),
  role: z.enum(['admin', 'super_admin'], {
    message: 'Role must be admin or super_admin.',
  }),
});

export async function changeStaffPlatformRoleAction(
  _prev: StaffActionResult,
  formData: FormData,
): Promise<StaffActionResult> {
  const guard = await requireSuperAdminActor();
  if (!guard.ok) return guard.result;

  const parsed = ChangeRoleInput.safeParse({
    targetId: formData.get('targetId'),
    role: formData.get('role'),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }
  const { targetId, role } = parsed.data;

  const supabase = getSupabaseServiceRole();
  const { data: target, error: lookupError } = await supabase
    .from('profiles')
    .select('id, email, role')
    .eq('id', targetId)
    .maybeSingle();
  if (lookupError) {
    return { ok: false, message: `Lookup failed: ${lookupError.message}` };
  }
  if (!target) {
    return { ok: false, message: 'Staff member not found.' };
  }
  const prevRole = String(target.role) as UserRole;
  if (!canAccessAdmin(prevRole)) {
    return { ok: false, message: 'Target is not an admin account.' };
  }

  if (prevRole === role) {
    return { ok: false, message: 'Role unchanged.' };
  }

  // Demoting super_admin → admin
    if (prevRole === 'super_admin' && role === 'admin') {
    const supers = await countSuperAdmins();
    if (supers <= 1) {
      return {
        ok: false,
        message: 'Cannot demote the last remaining super admin.',
      };
    }
  }

  const { error } = await supabase.from('profiles').update({ role }).eq('id', targetId);
  if (error) {
    return { ok: false, message: `Could not update role: ${error.message}` };
  }

  revalidateStaffSurfaces();
  return { ok: true, message: `Role updated to ${role}.` };
}

/* -------------------------------------------------------------------------- */
/* Remove admin (super_admin only)                                            */
/* -------------------------------------------------------------------------- */

const RemoveAdminInput = z.object({
  targetId: z.string().uuid('Invalid target id.'),
  confirmEmail: z.string().trim().min(1, 'Confirmation is required.'),
});

export async function removeAdminAction(
  _prev: StaffActionResult,
  formData: FormData,
): Promise<StaffActionResult> {
  const guard = await requireSuperAdminActor();
  if (!guard.ok) return guard.result;

  const parsed = RemoveAdminInput.safeParse({
    targetId: formData.get('targetId'),
    confirmEmail: formData.get('confirmEmail'),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }
  const { targetId, confirmEmail } = parsed.data;

  if (targetId === guard.viewerId) {
    return {
      ok: false,
      message: 'You cannot remove your own admin account from this surface.',
    };
  }

  const supabase = getSupabaseServiceRole();

  const { data: target, error: lookupError } = await supabase
    .from('profiles')
    .select('id, email, role')
    .eq('id', targetId)
    .maybeSingle();
  if (lookupError) {
    return { ok: false, message: `Lookup failed: ${lookupError.message}` };
  }
  if (!target) {
    return { ok: false, message: 'Target admin not found.' };
  }
  const targetEmail = String(target.email ?? '').trim().toLowerCase();
  if (targetEmail !== confirmEmail.toLowerCase()) {
    return {
      ok: false,
      message: 'Confirmation email does not match the target admin.',
    };
  }
  const targetRole = String(target.role) as UserRole;
  if (!canAccessAdmin(targetRole)) {
    return {
      ok: false,
      message: 'Target is not an admin (use the regular user tools).',
    };
  }

  const total = await countAdmins();
  if (total <= 1) {
    return {
      ok: false,
      message: 'Refusing to remove the last remaining admin.',
    };
  }

  if (targetRole === 'super_admin') {
    const supers = await countSuperAdmins();
    if (supers <= 1) {
      return {
        ok: false,
        message: 'Cannot remove the last remaining super admin.',
      };
    }
  }

  const { error } = await supabase.auth.admin.deleteUser(targetId);
  if (error) {
    return { ok: false, message: `Could not remove admin: ${error.message}` };
  }

  await supabase.from('profiles').delete().eq('id', targetId);

  revalidateStaffSurfaces();
  return { ok: true, message: `Removed ${targetEmail}.` };
}
