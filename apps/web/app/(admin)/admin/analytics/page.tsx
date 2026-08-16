import type { Metadata } from 'next';

import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { requireAdmin } from '@/lib/auth/dashboard';

export const metadata: Metadata = {
  title: 'Analytics — Artistrí admin',
};

export const dynamic = 'force-dynamic';

/**
 * `/admin/analytics` — placeholder for the operational analytics
 * surface.
 *
 * Will surface invite-conversion, account creation, active users,
 * uploads, collections, and revenue signals once the data pipeline
 * has enough volume to warrant a dedicated surface.
 */
export default async function AdminAnalyticsPage() {
  await requireAdmin('/admin/analytics');

  return (
    <AdminPlaceholder
      eyebrow="Analytics"
      title="Analytics are coming soon."
      description="This surface will track invite conversion, account creation, active users, uploads, collections, and revenue signals."
      capabilities={[
        'Invite list → signup conversion funnel.',
        'New account creation by type and source.',
        'Daily / weekly active users by account type.',
        'Upload volume by creator and medium.',
        'Collection / Journey publishing cadence.',
        'Revenue and edition / drop performance once commerce ships.',
      ]}
    />
  );
}
