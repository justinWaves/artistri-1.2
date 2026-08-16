import { describe, expect, it } from 'vitest';

import {
  canAccessAdminDashboard,
  canAccessDashboard,
  getDefaultDashboardPath,
  normalizeRole,
} from './dashboard';

describe('getDefaultDashboardPath', () => {
  it('sends admins to /admin', () => {
    expect(getDefaultDashboardPath('admin')).toBe('/admin');
  });

  it('sends every product role to the Channel in the App Shell', () => {
    expect(getDefaultDashboardPath('collector')).toBe('/app/discover');
    expect(getDefaultDashboardPath('creator')).toBe('/app/discover');
    expect(getDefaultDashboardPath('curator')).toBe('/app/discover');
    expect(getDefaultDashboardPath('venue')).toBe('/app/discover');
  });
});

describe('normalizeRole', () => {
  it('maps legacy admin roles to admin dashboard role', () => {
    expect(normalizeRole('admin')).toBe('admin');
    expect(normalizeRole('super_admin')).toBe('admin');
  });

  it('passes through account types', () => {
    expect(normalizeRole('creator')).toBe('creator');
    expect(normalizeRole('collector')).toBe('collector');
  });

  it('returns null for unknown values', () => {
    expect(normalizeRole('user')).toBeNull();
    expect(normalizeRole('')).toBeNull();
    expect(normalizeRole(undefined)).toBeNull();
  });
});

describe('canAccessDashboard', () => {
  it('denies unauthenticated actors', () => {
    expect(canAccessDashboard({ authenticated: false }, 'creator')).toBe(false);
  });

  it('allows creators into the creator workspace', () => {
    expect(
      canAccessDashboard({ authenticated: true, userRole: 'creator' }, 'creator'),
    ).toBe(true);
  });

  it('allows admins into any workspace', () => {
    const actor = { authenticated: true, userRole: 'admin' as const };
    expect(canAccessDashboard(actor, 'creator')).toBe(true);
    expect(canAccessDashboard(actor, 'venue')).toBe(true);
  });
});

describe('canAccessAdminDashboard', () => {
  it('allows admin and super_admin', () => {
    expect(
      canAccessAdminDashboard({ authenticated: true, userRole: 'admin' }),
    ).toBe(true);
    expect(
      canAccessAdminDashboard({ authenticated: true, userRole: 'super_admin' }),
    ).toBe(true);
  });

  it('denies creators', () => {
    expect(
      canAccessAdminDashboard({ authenticated: true, userRole: 'creator' }),
    ).toBe(false);
  });
});
