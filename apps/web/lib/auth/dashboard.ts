import 'server-only';

import { redirect } from 'next/navigation';
import {
  type DashboardActor,
  type DashboardRole,
  canAccessAdminDashboard,
  getDefaultDashboardPath,
  normalizeRole,
} from '@artistri/auth';
import { getAuthContext } from './session';

/**
 * Server-side dashboard auth helpers.
 *
 * These wrap `getAuthContext()` (which reads `profiles.role` from
 * Supabase) and translate it into the `DashboardRole` model used
 * by route guards and the authenticated `<AppShell>`.
 *
 * Pre-Milestone-4 mapping:
 *   profiles.role = 'admin' | 'super_admin'  → 'admin'
 *   profiles.role = 'creator'                → 'creator'
 *   profiles.role = 'user'                   → null
 *
 * Once `account_memberships` lands (M4), this module gains a
 * workspace-membership lookup and resolves
 * collector/curator/venue from real data.
 */

const SUPABASE_CONFIGURED = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

interface ResolvedDashboardActor extends DashboardActor {
  /** True when there is no Supabase project wired up locally. */
  supabaseConfigured: boolean;
  /** Best-guess primary dashboard surface for this actor, or null. */
  defaultRole: DashboardRole | null;
}

/**
 * Resolve the current request's dashboard actor: are they signed
 * in, what's their UserRole, what's the default workspace they
 * should land on?
 */
export async function getDashboardActor(): Promise<ResolvedDashboardActor> {
  const auth = await getAuthContext();
  const authenticated = Boolean(auth.profile_id);

  // Until account_memberships exists we cannot know which workspace
  // accounts a profile owns. Pre-M4 we project from UserRole only.
  const defaultRole = authenticated ? normalizeRole(auth.role) : null;

  return {
    authenticated,
    userRole: auth.role,
    workspaceTypes: [],
    supabaseConfigured: SUPABASE_CONFIGURED,
    defaultRole,
  };
}

/**
 * Convenience — returns just the role projection the dashboard
 * shell needs to render workspace chrome.
 */
export async function getCurrentDashboardRole(): Promise<DashboardRole | null> {
  const actor = await getDashboardActor();
  return actor.defaultRole;
}

/* -------------------- Route guards -------------------- */

/**
 * Server-side guard for any authenticated route. Redirects to the
 * gateway with `?redirect=` so post-sign-in lands the user back
 * here. Local-dev grace: when Supabase isn't configured, this
 * skips the redirect so the skeleton still renders.
 */
export async function requireAuthenticated(currentPath: string): Promise<void> {
  const actor = await getDashboardActor();
  if (!actor.supabaseConfigured) return;
  if (!actor.authenticated) {
    redirect(`/?redirect=${encodeURIComponent(currentPath)}`);
  }
}

/**
 * Guard the admin surface. Mirrors the existing `(admin)/layout.tsx`
 * behavior so admin dashboards inside the new `(dashboard)` group
 * stay consistent with the legacy `(admin)` group.
 *
 * Unauthenticated admin paths bounce to `/admin/sign-in` (the back-
 * of-house entry), not `/` (the consumer gateway). Non-admin
 * profiles get the calm `/unauthorized` page.
 */
export async function requireAdmin(currentPath = '/admin'): Promise<void> {
  const actor = await getDashboardActor();
  if (!actor.supabaseConfigured) return;
  if (!actor.authenticated) {
    redirect(`/admin/sign-in?redirect=${encodeURIComponent(currentPath)}`);
  }
  if (!canAccessAdminDashboard(actor)) {
    redirect('/unauthorized');
  }
}

/**
 * Guard a workspace dashboard. Admin can reach any workspace.
 * Other roles can only reach their own (or — for the placeholder
 * routes — any workspace they could plausibly own once
 * memberships exist).
 *
 * For the M4-prep sprint we deliberately permit any authenticated
 * user to reach the collector/curator/venue placeholder shells so
 * the scaffolds are reviewable. Once `account_memberships` is
 * live, swap the permissive branch for `canAccessDashboard()`.
 *
 * SECURITY POSTURE — collector/curator/venue:
 *   These shells render only static "workspace being prepared"
 *   copy. No private user data is fetched. Any change that adds
 *   a private query, mutation, or membership-scoped read to one
 *   of these routes MUST first replace the permissive branch
 *   below with a strict membership check (see TODO(M4.2)).
 */
export async function requireDashboardRole(
  target: DashboardRole,
  currentPath: string,
): Promise<void> {
  const actor = await getDashboardActor();
  if (!actor.supabaseConfigured) return;
  if (!actor.authenticated) {
    // Admin targets bounce to the back-of-house gateway, everyone
    // else to the consumer gateway.
    const gateway = target === 'admin' ? '/admin/sign-in' : '/';
    redirect(`${gateway}?redirect=${encodeURIComponent(currentPath)}`);
  }
  if (target === 'admin' && !canAccessAdminDashboard(actor)) {
    redirect('/unauthorized');
  }
  if (target === 'creator' && actor.userRole !== 'creator' && !canAccessAdminDashboard(actor)) {
    redirect('/unauthorized');
  }

  // TODO(M4.2): Replace permissive signed-in access for
  // collector / curator / venue with a strict
  // `account_memberships` lookup before rendering any private
  // workspace data. Until that lands, these dashboards are
  // scaffold-only — no private content may be added behind this
  // guard. See `docs/ROADMAP.md` Milestone 4.2 and
  // `docs/ACCOUNT_TYPES.md` "Dashboard role mapping".
}

/* -------------------- Post sign-in redirect -------------------- */

/**
 * Where should we send a freshly-authenticated profile by default?
 *
 *   - `?redirect=` if same-origin (caller validates).
 *   - admin / super_admin    → /admin
 *   - everyone else          → /app/discover (Channel, inside the App Shell)
 *
 * Returns the safe redirect string. Caller is responsible for
 * actually calling `redirect(...)`.
 */
export function resolvePostSignInRedirect(
  actor: DashboardActor,
  safeRedirect?: string | null,
): string {
  if (safeRedirect) return safeRedirect;
  if (canAccessAdminDashboard(actor)) {
    return getDefaultDashboardPath('admin');
  }
  return getDefaultDashboardPath('collector');
}
