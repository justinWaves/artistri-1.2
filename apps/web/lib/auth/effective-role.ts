import 'server-only';

import type { DashboardRole } from '@artistri/auth';
import { DASHBOARD_ROLES, normalizeRole } from '@artistri/auth';
import type { AuthContext } from '@artistri/types';

/**
 * `/app/*` effective-role resolution.
 *
 * The /app surface is rendered with role-aware chrome. The role
 * shown is the user's real role by default, but a privileged
 * preview switcher (super_admin in prod, anyone in dev) can
 * override it via `?viewAs=role` for design / QA purposes.
 *
 * IMPORTANT — preview is *display only*. It changes which nav
 * map renders and which role-flavored copy appears. It does NOT
 * grant capabilities, mutate the database, or relax server
 * permissions. Any future capability check inside /app/* must
 * read from the real user role, never from `viewAs`.
 *
 * This module is server-only so the gating logic cannot leak
 * client-side.
 */

/** Result of resolving the role to render the /app shell with. */
export interface EffectiveRoleResolution {
  /** The role used to drive nav + workspace label. */
  effectiveRole: DashboardRole;
  /** The real DashboardRole projection of the signed-in user. */
  realRole: DashboardRole;
  /**
   * True when the current viewer is allowed to use the preview
   * switcher. Drives whether `<ViewAsSwitcher>` renders.
   */
  canPreview: boolean;
  /**
   * Non-null when the resolution honored an explicit `?viewAs=…`
   * query parameter. Useful for analytics and for the switcher's
   * "currently previewing" affordance.
   */
  previewedRole: DashboardRole | null;
}

interface ResolveArgs {
  auth: AuthContext;
  /** Raw value of the `viewAs` query string param, if any. */
  viewAs?: string | string[] | null;
}

const DEV_ENV = process.env.NODE_ENV !== 'production';

/**
 * Compute the role to render the /app shell with for the current
 * request.
 *
 * Order of operations:
 *
 *   1. Resolve real role. Super_admin / admin → 'admin'. Creator
 *      role → 'creator'. Everyone else → 'collector' (the default
 *      consumer experience).
 *   2. Resolve canPreview = (real role is admin) OR (NODE_ENV is not production).
 *      Anyone with that ability may override the role with viewAs.
 *   3. If canPreview AND viewAs is a valid DashboardRole, return that
 *      as effectiveRole. Otherwise effectiveRole = real role.
 */
export function effectiveRoleFor({
  auth,
  viewAs,
}: ResolveArgs): EffectiveRoleResolution {
  const realRole = projectRealRole(auth);
  const canPreview = realRole === 'admin' || DEV_ENV;
  const requestedPreview = canPreview ? parseViewAs(viewAs) : null;

  return {
    effectiveRole: requestedPreview ?? realRole,
    realRole,
    canPreview,
    previewedRole: requestedPreview,
  };
}

/**
 * Project the canonical UserRole onto a DashboardRole.
 *
 * Until `account_memberships` lands (M4), we don't know whether a
 * given `profiles.role = 'user'` profile owns a collector account
 * or not. For the /app preview shell we optimistically treat any
 * signed-in non-creator-non-admin profile as a Collector so the
 * shell renders something useful. Real capability gates arrive
 * with the capability migration next sprint.
 */
function projectRealRole(auth: AuthContext): DashboardRole {
  const normalized = normalizeRole(auth.role);
  if (normalized) return normalized;
  return 'collector';
}

function parseViewAs(raw: ResolveArgs['viewAs']): DashboardRole | null {
  if (!raw) return null;
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== 'string') return null;
  if (!DASHBOARD_ROLES.includes(value as DashboardRole)) return null;
  return value as DashboardRole;
}
