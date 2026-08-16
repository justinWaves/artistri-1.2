import { ComingSoonGateway } from '@/components/landing/coming-soon-gateway';

export const metadata = {
  title: 'Create a collector account — Artistrí',
  description:
    'Collector accounts are opening soon. Join the invite list and we will let you in when applications open.',
};

/**
 * `/signup/collector` — premium "coming soon" surface for the
 * collector signup intake.
 *
 * Reachable from `/signup` (mode selector → Collector). The
 * canonical URL is documented in the design system; keep stable.
 *
 * Funnels into `/invite?accountType=collector` via the canonical
 * `<ComingSoonGateway>` shell — same surface the broader
 * `/collector` URL renders, so the visitor's path doesn't matter:
 * both arrive at the same calm intake gateway.
 */
export default function SignupCollectorPage() {
  return (
    <ComingSoonGateway
      accountType="collector"
      eyebrow="For collectors"
      title="Collector accounts are opening soon."
      body="Build your cultural library from original work, editions, releases, and experiences. Join the list and we will let you in as collector accounts open."
    />
  );
}
