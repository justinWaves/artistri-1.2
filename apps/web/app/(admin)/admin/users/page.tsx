import type { Metadata } from 'next';

import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { requireAdmin } from '@/lib/auth/dashboard';

export const metadata: Metadata = {
  title: 'Active users — Artistrí admin',
};

export const dynamic = 'force-dynamic';

/**
 * `/admin/users` — placeholder for the active-user roster.
 *
 * Will be the operational surface for managing real Artistrí
 * profiles (collectors, creators, curators, venues) once
 * `account_memberships` is live and the platform has signups
 * to manage.
 *
 * Until then this page communicates intent + future scope to
 * any admin who clicks through, so the sidebar entry isn't
 * a confusing 404-looking dead end.
 */
export default async function AdminUsersPage() {
  await requireAdmin('/admin/users');

  return (
    <AdminPlaceholder
      eyebrow="Active users"
      title="Active user management is coming soon."
      description="This surface will support search, pagination, account filters, role filters, deactivation, suspension, and account review."
      capabilities={[
        'Search by name, email, account type, or status.',
        'Filter by account type (collector / creator / curator / venue).',
        'Filter by platform role (user / creator / admin / super admin).',
        'Inspect account memberships across multiple workspaces.',
        'Deactivate, suspend, or restore user accounts.',
        'Review account activity, sign-in history, and recent uploads.',
      ]}
    />
  );
}
