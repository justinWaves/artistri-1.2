import { ComingSoonGateway } from '@/components/landing/coming-soon-gateway';

export const metadata = {
  title: 'Curator applications — Artistrí',
  description:
    'Curator applications are opening soon. For DJs, editors, magazines, tastemakers, gallerists, and cultural signal builders.',
};

/**
 * `/apply/curator` — premium "coming soon" surface for curators.
 *
 * Linked from `/signup` (mode selector → Curator) and from the
 * desktop footer / signup pathway cards. Funnels into
 * `/invite?accountType=curator` via the canonical
 * `<ComingSoonGateway>` shell.
 *
 * The previous editorial multi-section placeholder has been retired
 * in favour of one calm, premium gateway page that funnels every
 * lead into the same invite intake.
 */
export default function ApplyCuratorPage() {
  return (
    <ComingSoonGateway
      accountType="curator"
      eyebrow="For curators"
      title="Curator applications are opening soon."
      body="For DJs, editors, magazines, tastemakers, gallerists, and cultural signal builders. Join the list and we will reach out as the curator program opens."
    />
  );
}
