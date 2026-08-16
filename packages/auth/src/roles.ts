import type { UserRole } from '@artistri/schemas';

export type { UserRole } from '@artistri/schemas';

export const ROLE_RANK: Record<UserRole, number> = {
  user: 0,
  creator: 1,
  admin: 2,
  super_admin: 3,
};

/** Returns true if `role` has at least the same level of access as `minRole`. */
export function hasRoleAtLeast(role: UserRole, minRole: UserRole): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[minRole];
}

export const ADMIN_ROLES: ReadonlyArray<UserRole> = ['admin', 'super_admin'];
export const CREATOR_ROLES: ReadonlyArray<UserRole> = ['creator', 'admin', 'super_admin'];
