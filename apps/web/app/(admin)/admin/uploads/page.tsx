import type { Metadata } from 'next';

import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { requireAdmin } from '@/lib/auth/dashboard';

export const metadata: Metadata = {
  title: 'Uploads — Artistrí admin',
};

export const dynamic = 'force-dynamic';

/**
 * `/admin/uploads` — placeholder for the upload moderation surface.
 *
 * Will be the operational surface for reviewing media uploads
 * (audio, video, images, archives) and the works they belong to,
 * once the upload pipeline is in production traffic.
 */
export default async function AdminUploadsPage() {
  await requireAdmin('/admin/uploads');

  return (
    <AdminPlaceholder
      eyebrow="Uploads"
      title="Upload moderation is coming soon."
      description="This surface will show media uploads, works, processing state, creator, moderation state, and storage metadata."
      capabilities={[
        'List uploads by recency, processing state, or moderation queue.',
        'Inspect media metadata (type, size, duration, storage path).',
        'Approve, hold, or reject uploads with admin notes.',
        'Trace each upload back to its parent Work and Creator.',
        'Surface stalled or failed transcodes for manual retry.',
        'Audit storage growth per creator / per medium.',
      ]}
    />
  );
}
