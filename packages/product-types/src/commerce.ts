/**
 * Artistrí commerce types — canonical (Milestone 3).
 *
 * Three primitives:
 *
 *   - Credit            Direct support payment (no delivered artifact).
 *   - Edition           A purchasable version of a Work (download,
 *                       physical, experience, stream-unlock).
 *   - DownloadEntitlement
 *                       A Profile's right to download files from an
 *                       Edition after purchase.
 *
 * Stripe integration lives outside this package; these types describe
 * the platform-side shape.
 */

/* -------------------- Enums -------------------- */

export type CreditStatus =
  | 'pending'
  | 'succeeded'
  | 'refunded'
  | 'failed';

export type EditionFormat =
  | 'download'
  | 'physical'
  | 'experience'
  | 'stream_unlock';

/* -------------------- Credit -------------------- */

/**
 * A monetary support payment from a Profile to a Creator. Brands as
 * "credits" in copy — friendly + serious. No delivered artifact.
 */
export interface Credit {
  id: string;
  /** The supporter Profile. */
  from_profile_id: string;
  /** Creator account receiving the credit. */
  to_account_id: string;
  amount_cents: number;
  /** ISO 4217 currency code. */
  currency: string;
  status: CreditStatus;
  /** Optional public note from the supporter. */
  message: string | null;
  stripe_payment_intent_id: string | null;
  created_at: string;
}

/* -------------------- Edition -------------------- */

/**
 * A purchasable version of a Work — vinyl record, signed print,
 * download bundle, ticketed listening session, etc.
 */
export interface Edition {
  id: string;
  work_id: string;
  format: EditionFormat;
  /** Display title (e.g. "Limited 12-inch", "Signed Print"). */
  title: string;
  description: string | null;
  price_cents: number;
  currency: string;
  /** `null` = unlimited inventory. */
  inventory: number | null;
  is_active: boolean;
  created_at: string;
}

/* -------------------- DownloadEntitlement -------------------- */

/**
 * A Profile's right to download files from an Edition after purchase.
 * Decoupled from purchase records so entitlements can be granted by
 * other means in the future (gift, promo, residency, etc.).
 */
export interface DownloadEntitlement {
  id: string;
  profile_id: string;
  edition_id: string;
  granted_at: string;
  /** `null` = permanent. */
  expires_at: string | null;
  /** Soft cap counter; useful for observability. */
  download_count: number;
}
