/**
 * Pure permission helpers. No DB calls — these mirror the rules enforced
 * by Postgres RLS policies in supabase/migrations/0001_initial_schema.sql.
 *
 * Treat these helpers as a UI-side optimistic check. The database is the
 * actual source of truth; never trust the result of these functions for
 * security-critical actions on the server without re-checking DB state.
 */

import type { UserRole, WorkStatus } from '@artistri/schemas';
import { ADMIN_ROLES } from './roles';

export interface ActorContext {
  role: UserRole;
  profile_id: string | null;
  /** Creator id linked to this profile, if any. */
  creator_id: string | null;
}

export interface WorkContext {
  creator_id: string;
  status: WorkStatus;
}

export interface PurchaseContext {
  edition_is_active: boolean;
  buyer_role: UserRole;
}

export function canAccessAdmin(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role);
}

/**
 * Staff roster mutations — create/remove admins and change platform roles.
 * Only `super_admin` may perform these; plain `admin` is read-only on /admin/staff.
 */
export function canManageAdminRoster(role: UserRole): boolean {
  return role === 'super_admin';
}

export function canManageWork(actor: ActorContext, work: WorkContext): boolean {
  if (canAccessAdmin(actor.role)) return true;
  if (!actor.creator_id) return false;
  if (actor.creator_id !== work.creator_id) return false;
  return work.status === 'draft' || work.status === 'submitted';
}

export function canPublishWork(actor: ActorContext, work: WorkContext): boolean {
  if (canAccessAdmin(actor.role)) return true;
  return false;
}

export function canPurchaseWork(actor: ActorContext, ctx: PurchaseContext): boolean {
  if (!ctx.edition_is_active) return false;
  // Anyone with a profile can buy. (Future: block buyers banned from commerce.)
  return actor.profile_id !== null;
}

export function canManageCollection(actor: ActorContext): boolean {
  return canAccessAdmin(actor.role);
}

export function canApproveCreators(actor: ActorContext): boolean {
  return canAccessAdmin(actor.role);
}
