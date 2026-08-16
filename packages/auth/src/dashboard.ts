import type { AccountType, AccountStatus } from '@artistri/product-types';
import type { UserRole } from '@artistri/schemas';
import { ADMIN_ROLES } from './roles';

/**
 * Dashboard role model — the routing/protection surface.
 *
 * Why this exists alongside `AccountType` and `UserRole`:
 *
 *   - `AccountType` (4) is a **product** concept — the kind of
 *     workspace identity a Profile operates under
 *     (collector / creator / curator / venue). The forward target
 *     is a DB `accounts.account_type` enum; the live schema is
 *     converging on it via the post-M4.5 migrations (see
 *     `docs/DATA_MODEL.md`).
 *
 *   - `UserRole` (4) is the **security role** that sits on
 *     `profiles.role` today (`user | creator | admin | super_admin`).
 *     Admin/super_admin are not workspaces — they are platform
 *     elevations.
 *
 *   - `DashboardRole` (5) is what the **dashboard shell + route
 *     protection** care about: "which workspace is this user
 *     currently rendering, and is admin one of the surfaces?"
 *     It is `AccountType | 'admin'`.
 *
 * Treat this as a thin projection layer. The canonical sources of
 * truth remain `AccountType` (in `packages/product-types`) and
 * `UserRole` (in `packages/schemas`).
 *
 * See `docs/ACCOUNT_TYPES.md` for the full reconciliation.
 */

export type DashboardRole = AccountType | 'admin';

export const DASHBOARD_ROLES: ReadonlyArray<DashboardRole> = [
  'collector',
  'creator',
  'curator',
  'venue',
  'admin',
];

/* -------------------- Type guards -------------------- */

export function isAccountType(value: unknown): value is AccountType {
  return (
    value === 'collector' ||
    value === 'creator' ||
    value === 'curator' ||
    value === 'venue'
  );
}

export function isDashboardRole(value: unknown): value is DashboardRole {
  return value === 'admin' || isAccountType(value);
}

/* -------------------- Routing -------------------- */

/**
 * Default landing URL for each role after sign-in.
 *
 * Admins go to the back-of-house console; every product role lands
 * in the authenticated App Shell at the Channel (`/app/discover`).
 * The per-role nav inside `<AppShell>` diverges from there. The
 * pre-`/app` workspace shells (`/creator`, `/collector`, `/curator`,
 * `/venue`) are no longer the sign-in destination.
 *
 * Referenced by the gateway sign-in action via
 * `resolvePostSignInRedirect`.
 */
export function getDefaultDashboardPath(role: DashboardRole): string {
  return role === 'admin' ? '/admin' : '/app/discover';
}

/* -------------------- Role normalization -------------------- */

/**
 * Map a free-form input (legacy `UserRole` from `profiles.role`,
 * a draft `AccountType`, or a raw string) onto the canonical
 * `DashboardRole`. Returns `null` when the input is unknown.
 *
 * Mapping rules (transitional — until M4 lands the new schema):
 *
 *   admin / super_admin (UserRole)  → 'admin'
 *   creator             (UserRole)  → 'creator'
 *   user                (UserRole)  → null (no workspace yet — caller
 *                                     decides whether to default to
 *                                     'collector' or to /discover)
 *   any AccountType                  → that AccountType
 *
 * The `user → null` case is intentional. We do not yet auto-bind
 * every authenticated profile to a Collector workspace — that is
 * a Milestone 4 migration.
 */
export function normalizeRole(input: unknown): DashboardRole | null {
  if (typeof input !== 'string') return null;
  if (isDashboardRole(input)) return input;
  if (input === 'super_admin') return 'admin';
  return null;
}

/* -------------------- Permission checks -------------------- */

export interface DashboardActor {
  /** True if a session exists. */
  authenticated: boolean;
  /** Legacy `profiles.role` value, if known. */
  userRole?: UserRole | null;
  /** Future: workspace memberships from `account_memberships`. */
  workspaceTypes?: ReadonlyArray<AccountType>;
}

/**
 * Can this actor render the dashboard for `target`?
 *
 *   - Admin can access every dashboard surface.
 *   - Creator UserRole maps to the creator workspace.
 *   - Collector/curator/venue are gated on workspace membership.
 *     Until membership data exists (pre-M4), only admin can reach
 *     them — except when the actor is _the user themselves_ landing
 *     on their own placeholder, which is enforced by the route
 *     layout, not here.
 *
 * This helper is intentionally conservative. Server route guards
 * combine it with `getCurrentDashboardRole()` to decide redirects.
 *
 * TODO(M4.2): `actor.workspaceTypes` is currently always empty —
 * `account_memberships` does not exist yet. The permissive branch
 * for collector/curator/venue in `requireDashboardRole()`
 * (apps/web/lib/auth/dashboard.ts) papers over this. When the
 * `account_memberships` migration applies, populate
 * `workspaceTypes` from real data and remove the permissive
 * branch.
 */
export function canAccessDashboard(
  actor: DashboardActor,
  target: DashboardRole,
): boolean {
  if (!actor.authenticated) return false;
  if (target === 'admin') return canAccessAdminDashboard(actor);
  if (actor.userRole && ADMIN_ROLES.includes(actor.userRole)) return true;
  if (target === 'creator' && actor.userRole === 'creator') return true;
  if (actor.workspaceTypes?.includes(target)) return true;
  return false;
}

/** Convenience — dashboard-side mirror of `permissions.canAccessAdmin`. */
export function canAccessAdminDashboard(actor: DashboardActor): boolean {
  if (!actor.authenticated) return false;
  if (!actor.userRole) return false;
  return ADMIN_ROLES.includes(actor.userRole);
}

/* -------------------- Status helpers -------------------- */

export type DashboardStatus = AccountStatus;

/**
 * Re-export for convenience so dashboard code only needs to import
 * from one place. The canonical type still lives in
 * `@artistri/product-types`.
 */
export type { AccountStatus, AccountType } from '@artistri/product-types';
