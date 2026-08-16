import { json, jsonError, parseJsonBody } from '@artistri/api/server';
import { CheckoutRequestSchema } from '@artistri/schemas';
import { getAuthContext } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

/**
 * POST /api/stripe/checkout
 *
 * Creates a Stripe Checkout Session for an active edition.
 *
 * MVP TODO:
 *   1. Validate the edition is active and quantity_remaining > 0.
 *   2. Insert a `purchases` row with status='pending'.
 *   3. Create a Stripe Checkout Session, attach `purchases.id` as
 *      `client_reference_id`, return `session.url`.
 *   4. Stripe webhook flips status → 'paid' and creates entitlement.
 */
export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return jsonError('Stripe is not configured.', 503);
  }

  const auth = await getAuthContext();
  if (!auth.profile_id) return jsonError('Sign in required.', 401);

  const parsed = await parseJsonBody(request, CheckoutRequestSchema);
  if (!parsed.ok) return parsed.response;

  return json(
    {
      todo: 'wire Stripe Checkout Session creation',
      edition_id: parsed.data.edition_id,
      buyer_profile_id: auth.profile_id,
    },
    { status: 501 },
  );
}
