import Stripe from 'stripe';
import { json, jsonError } from '@artistri/api/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * POST /api/stripe/webhook
 *
 * Stripe webhook receiver. Reads the raw body, VERIFIES the Stripe
 * signature against `STRIPE_WEBHOOK_SECRET`, and (future) routes events to
 * handlers using the service-role Supabase client — Stripe calls this
 * endpoint without a user session.
 *
 * SECURITY: signature verification is mandatory. Without it, anyone who can
 * reach this URL could POST a forged `checkout.session.completed` and mint
 * entitlements. `stripe.webhooks.constructEvent` recomputes the HMAC over the
 * raw body and enforces the timestamp tolerance encoded in the signature
 * header, which also gives replay protection (default 5-minute window).
 *
 * MVP TODO (dispatch — deliberately not wired yet, so no state is mutated):
 *   switch (event.type):
 *     - 'checkout.session.completed' → set purchase paid + create entitlement
 *     - 'charge.refunded'            → set purchase refunded + revoke entitlement
 *     - 'charge.dispute.created'     → set purchase disputed
 *   always 200 OK after persisting (Stripe retries non-2xx).
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = request.headers.get('stripe-signature');

  if (!secret) {
    return jsonError('Stripe webhook secret not configured.', 503);
  }
  if (!sig) {
    return jsonError('Missing stripe-signature header.', 400);
  }

  // Raw body is required for verification — do NOT JSON-parse first; the HMAC
  // is computed over the exact bytes Stripe sent.
  const rawBody = await request.text();
  if (!rawBody) {
    return jsonError('Empty body.', 400);
  }

  // The API key is not used by constructEvent (verification is a local HMAC),
  // but the SDK constructor requires a string.
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '');

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, secret);
  } catch {
    // Do not echo the underlying error — it can reveal tolerance/secret
    // details. Forged, tampered, or expired-timestamp events land here.
    return jsonError('Invalid signature.', 400);
  }

  // Signature verified. Dispatch is a no-op until checkout ships (see TODO).
  // `event.type` is non-sensitive; no PII or tokens are logged or returned.
  return json({ received: true, type: event.type });
}
