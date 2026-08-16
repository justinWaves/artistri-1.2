/**
 * Single source of truth for the version stamps written alongside
 * every consent capture (currently the public `/invite` form).
 *
 * # What "version" means here
 *
 * We track the **effective date** of the Terms of Service and
 * Privacy Policy a user agreed to. Plain ISO dates (`YYYY-MM-DD`)
 * rather than semver — these documents iterate in calendar time,
 * not feature releases, and dates make admin spot-checks readable
 * without a changelog lookup.
 *
 * # Why one constant per document
 *
 * Each document moves independently. A privacy update doesn't
 * force a re-acceptance of the terms (and vice versa). Keeping
 * them split lets us roll one without touching the other.
 *
 * # How to publish a new version
 *
 *   1. Update the copy on `app/(legal)/{terms|privacy}/page.tsx`.
 *   2. Bump the matching constant below.
 *   3. Update the visible "Effective Date" line on the page so it
 *      matches the new constant.
 *   4. Decide whether re-acceptance is needed (material change →
 *      yes; clerical fix → no) and plan the comms accordingly.
 *
 * The DB columns (`terms_version`, `privacy_version` on
 * `early_invite_requests`) are plain `text` so a bump here is
 * picked up by the next submission without a migration.
 */

export const TERMS_VERSION = '2026-05-14' as const;
export const PRIVACY_VERSION = '2026-05-14' as const;

/** Human-readable effective date shared by both legal pages. */
export const LEGAL_EFFECTIVE_DATE_LABEL = 'May 14, 2026' as const;

export type TermsVersion = typeof TERMS_VERSION;
export type PrivacyVersion = typeof PRIVACY_VERSION;
