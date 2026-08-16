import 'server-only';

import { ADMIN_ROLES, type UserRole } from '@artistri/auth';
import {
  isMissingStructuredProfileColumnsError,
  splitDisplayName,
} from '@/lib/admin/profile-schema-compat';
import { getSupabaseServiceRole } from '@/lib/supabase/server';
import type { StaffMember } from './staff-types';

/**
 * Server-side staff queries.
 *
 * "Staff" in the UI sense means anyone with `profiles.role IN
 * ('admin', 'super_admin')`. We intentionally avoid leaking
 * non-admin profiles into this surface even though the
 * service-role client could read them — the page is for managing
 * the back-of-house roster, not for browsing the user table.
 *
 * Why service-role here?
 *   - We need `auth.users` data (`created_at`, `last_sign_in_at`,
 *     and the canonical email) which the anon client cannot read.
 *   - Auth admin endpoints (`auth.admin.listUsers`,
 *     `auth.admin.updateUserById`) require the service-role key.
 *
 * Caller responsibility: every entry point that calls these
 * queries MUST gate the request with `requireAdmin()` first.
 * The service-role client bypasses RLS, so this module can never
 * be the access boundary.
 */

interface ListStaffOptions {
  /**
   * Profile id of the signed-in admin viewing the page. Used to
   * mark the row as `isSelf` so the client can disable
   * self-destructive actions. May be null (the page guard would
   * normally prevent that, but we degrade gracefully rather than
   * crash if the auth context lookup ever races with the query).
   */
  viewerId: string | null;
}

export async function listStaffMembers({ viewerId }: ListStaffOptions): Promise<StaffMember[]> {
  const supabase = getSupabaseServiceRole();

  const modernSelect =
    'id, email, role, first_name, last_name, title, birthday, phone, avatar_url';
  const legacySelect = 'id, email, role, display_name, avatar_url';

  let profiles: Record<string, unknown>[] | null = null;
  let useLegacyFields = false;

  const modernRes = await supabase
    .from('profiles')
    .select(modernSelect)
    .in('role', ADMIN_ROLES as readonly string[]);

  if (modernRes.error) {
    if (isMissingStructuredProfileColumnsError(modernRes.error.message)) {
      const legacyRes = await supabase
        .from('profiles')
        .select(legacySelect)
        .in('role', ADMIN_ROLES as readonly string[]);
      if (legacyRes.error) {
        throw new Error(`[staff] Failed to load profiles: ${legacyRes.error.message}`);
      }
      profiles = (legacyRes.data ?? []) as Record<string, unknown>[];
      useLegacyFields = true;
    } else {
      throw new Error(`[staff] Failed to load profiles: ${modernRes.error.message}`);
    }
  } else {
    profiles = (modernRes.data ?? []) as Record<string, unknown>[];
  }

  if (!profiles || profiles.length === 0) return [];

  // 2. Pull every auth user we need timestamps for. Supabase
  //    Admin API has no "list by id" — we paginate `listUsers()`
  //    and filter locally. For our admin roster (low single
  //    digits) this is trivial; if the staff list ever grows
  //    into the hundreds we'll switch to a Postgres view.
  const wantedIds = new Set<string>(profiles.map((p) => String(p.id)));
  const authIndex = new Map<string, { createdAt: string; lastSignInAt: string | null }>();

  let page = 1;
  while (page < 50) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) {
      throw new Error(`[staff] Failed to load auth users: ${error.message}`);
    }
    if (!data || data.users.length === 0) break;
    for (const u of data.users) {
      if (wantedIds.has(u.id)) {
        authIndex.set(u.id, {
          createdAt: u.created_at ?? new Date(0).toISOString(),
          lastSignInAt: u.last_sign_in_at ?? null,
        });
      }
    }
    if (data.users.length < 200) break;
    page += 1;
  }

  // 3. Stitch the two sides together. Profiles that have no
  //    matching auth.users row (orphaned) are skipped — they
  //    can't sign in anyway and showing them invites confused
  //    edits.
  const rows: StaffMember[] = [];
  for (const profile of profiles) {
    const id = String(profile.id);
    const authMeta = authIndex.get(id);
    if (!authMeta) continue;

    let firstName: string | null;
    let lastName: string | null;
    let title: string | null;
    let birthday: string | null;
    let phone: string | null;

    if (useLegacyFields) {
      const split = splitDisplayName(
        profile.display_name == null ? null : String(profile.display_name),
      );
      firstName = split.firstName;
      lastName = split.lastName;
      title = null;
      birthday = null;
      phone = null;
    } else {
      firstName = profile.first_name == null ? null : String(profile.first_name);
      lastName = profile.last_name == null ? null : String(profile.last_name);
      title = profile.title == null ? null : String(profile.title);
      birthday =
        profile.birthday == null ? null : String(profile.birthday).slice(0, 10);
      phone = profile.phone == null ? null : String(profile.phone);
    }

    rows.push({
      id,
      email: String(profile.email ?? ''),
      firstName,
      lastName,
      title,
      birthday,
      phone,
      avatarUrl:
        profile.avatar_url == null ? null : String(profile.avatar_url),
      role: String(profile.role) as UserRole,
      createdAt: authMeta.createdAt,
      lastSignInAt: authMeta.lastSignInAt,
      isSelf: viewerId !== null && id === viewerId,
    });
  }

  // Stable, friendly ordering: self first (so the admin sees
  // their own row at a glance), then alphabetical by email.
  rows.sort((a, b) => {
    if (a.isSelf && !b.isSelf) return -1;
    if (!a.isSelf && b.isSelf) return 1;
    return a.email.localeCompare(b.email);
  });

  return rows;
}

/**
 * Returns the count of users with an admin/super_admin role.
 * Used by the remove/demote actions to refuse the operation
 * when it would leave the platform with zero admins.
 */
export async function countAdmins(): Promise<number> {
  const supabase = getSupabaseServiceRole();
  const { count, error } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .in('role', ADMIN_ROLES as readonly string[]);
  if (error) {
    throw new Error(`[staff] Failed to count admins: ${error.message}`);
  }
  return count ?? 0;
}

/** Used to refuse removing / demoting the last super_admin. */
export async function countSuperAdmins(): Promise<number> {
  const supabase = getSupabaseServiceRole();
  const { count, error } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'super_admin');
  if (error) {
    throw new Error(`[staff] Failed to count super admins: ${error.message}`);
  }
  return count ?? 0;
}
