import { ComingSoonGateway } from '@/components/landing/coming-soon-gateway';

export const metadata = {
  title: 'Creator applications — Artistrí',
  description:
    'Creator applications are opening soon. Join the invite list to be first in line when Artistrí opens to working artists.',
};

/**
 * `/apply/creator` — premium "coming soon" surface for creators.
 *
 * Linked from `/signup` (mode selector → Creator) and from any
 * legacy footer link. Funnels into `/invite?accountType=creator`
 * via the canonical `<ComingSoonGateway>` shell.
 *
 * The previous redirect-only stub (`redirect('/apply')`) has been
 * removed — every account-path coming-soon page now stands on its
 * own with role-specific copy and a single CTA.
 */
export default function ApplyCreatorPage() {
  return (
    <ComingSoonGateway
      accountType="creator"
      eyebrow="For creators"
      title="Creator applications are opening soon."
      body="Join the invite list to be first in line when Artistrí opens to working artists. We are bringing on a small number of creators each month, by hand."
    />
  );
}
