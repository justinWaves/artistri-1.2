import type { UserRole } from '@artistri/auth';

/**
 * Shared shape passed from the staff server query into the
 * staff client UI. Kept narrow on purpose — we never hand the
 * client the raw Supabase user object (which leaks identity
 * provider metadata, recovery tokens, etc.).
 */
export interface StaffMember {
  /** auth.users.id (also profiles.id). */
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  title: string | null;
  /** ISO date string `YYYY-MM-DD`, from Postgres `date`. */
  birthday: string | null;
  phone: string | null;
  /** Resolved from `profiles.avatar_url`. May be null. */
  avatarUrl: string | null;
  /** Resolved from `profiles.role`. */
  role: UserRole;
  /** ISO timestamp from `auth.users.created_at`. */
  createdAt: string;
  /** ISO timestamp from `auth.users.last_sign_in_at`. May be null. */
  lastSignInAt: string | null;
  /**
   * True when this row corresponds to the currently signed-in
   * admin viewing the page. The server resolves it once and the
   * client uses it to disable self-destructive actions
   * (remove / demote).
   */
  isSelf: boolean;
}
