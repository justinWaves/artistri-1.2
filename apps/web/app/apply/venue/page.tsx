import { ComingSoonGateway } from '@/components/landing/coming-soon-gateway';

export const metadata = {
  title: 'Venue applications — Artistrí',
  description:
    'Venue applications are opening soon. For rooms, galleries, listening spaces, kitchens, residencies, and cultural hosts.',
};

/**
 * `/apply/venue` — premium "coming soon" surface for venues.
 *
 * Linked from `/signup` (mode selector → Venue) and from the legacy
 * footer / pathway cards. Funnels into `/invite?accountType=venue`
 * via the canonical `<ComingSoonGateway>` shell.
 *
 * The previous editorial multi-section placeholder has been retired
 * in favour of one calm gateway page that funnels every lead into
 * the same invite intake.
 */
export default function ApplyVenuePage() {
  return (
    <ComingSoonGateway
      accountType="venue"
      eyebrow="For venues"
      title="Venue applications are opening soon."
      body="For rooms, galleries, listening spaces, kitchens, residencies, and cultural hosts. Join the list and we will be in touch as the venue program opens."
    />
  );
}
