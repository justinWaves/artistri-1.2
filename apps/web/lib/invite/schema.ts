import { z } from 'zod';

import type { AccountType } from '@artistri/product-types';

import { normalizeInvitePhone, INVITE_PHONE_ERROR } from './phone';

/**
 * Schemas + canonical lookups for the early-invite intake.
 *
 * Single source of truth shared by:
 *   - the public `/invite` server action (validation + insert)
 *   - the admin invite-list filters (status / account-type enums)
 *   - any future API surface that wants to read or mutate the table
 *
 * Account types come from `@artistri/product-types` so we never
 * hard-code `'collector' | 'creator' | …` in three places.
 */

/* -------------------- Account type -------------------- */

export const ACCOUNT_TYPES: ReadonlyArray<AccountType> = [
  'collector',
  'creator',
  'curator',
  'venue',
];

const accountTypeEnum = z.enum(['collector', 'creator', 'curator', 'venue'], {
  // Custom error so a client that bypasses the disabled submit and
  // posts without a role gets human copy instead of zod's raw
  // "Invalid enum value. Expected 'collector' | …" string.
  errorMap: () => ({ message: 'Choose how you want to join Artistrí.' }),
});

/* -------------------- Status -------------------- */

export const INVITE_STATUSES = [
  'new',
  'reviewed',
  'invited',
  'converted',
  'archived',
] as const;

export type InviteStatus = (typeof INVITE_STATUSES)[number];

export const inviteStatusEnum = z.enum(INVITE_STATUSES);

/* -------------------- Attribution source -------------------- */

/**
 * Allow-listed `?source=` channels for `/invite`.
 *
 * The public URL surfaces only these values from QR codes, business
 * cards, events, studio visits, and direct founder outreach. The
 * server action drops anything not in this list to `NULL` rather
 * than rejecting submissions — bad URL params should never block a
 * real lead from getting on the list.
 *
 * Migration `0005_early_invite_requests_source.sql` adds the
 * nullable `source` column; this list is the single source of
 * truth for which values we'll accept.
 */
export const INVITE_SOURCES = [
  'business_card',
  'event',
  'studio_visit',
  'founder_outreach',
  'qr',
] as const;

export type InviteSource = (typeof INVITE_SOURCES)[number];

const inviteSourceSet = new Set<string>(INVITE_SOURCES);

export function isInviteSource(value: unknown): value is InviteSource {
  return typeof value === 'string' && inviteSourceSet.has(value);
}

/**
 * Coerce a raw URL param / form value into a known `InviteSource`
 * or `null`. Used by both the page (preselection) and the server
 * action (persistence) so the allowlist lives in exactly one place.
 */
export function parseInviteSource(input: unknown): InviteSource | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim().toLowerCase();
  return isInviteSource(trimmed) ? trimmed : null;
}

/* -------------------- Public submission -------------------- */

/**
 * Public submission schema for the `/invite` form.
 *
 * # Phone posture
 *
 * Phone is optional. When the field is empty (or whitespace only)
 * the parsed value is `null` — submission proceeds and the column
 * stays nullable.
 *
 * When the user does type a phone number, we run the same
 * `libphonenumber-js`-backed validator the form uses on blur. If
 * the value can't be parsed to a valid E.164 number we reject the
 * submission with the canonical `INVITE_PHONE_ERROR` copy. If it
 * does parse, we persist the **E.164 normalised form** (e.g.
 * `+15555555555`) — never the raw user input.
 *
 * # Honeypot
 *
 * Honeypot field (`company`) MUST be empty — bots fill every text
 * input by default; humans never see this one (it's `aria-hidden`
 * + `tabIndex={-1}` + visually hidden).
 *
 * # Consent posture
 *
 *   - `consent_contact` is **required true**. The form's submit
 *     button is disabled until checked, but we re-validate here.
 *   - `consent_sms` is optional. The action additionally coerces
 *     it to `false` whenever no phone is on file — never trust
 *     the client.
 */
export const InviteSubmissionInput = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Tell us your name.')
    .max(120, 'Name is too long.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Enter a valid email address.')
    .max(254, 'Email is too long.'),
  phone: z.preprocess(
    (value) => {
      if (typeof value !== 'string') return null;
      const trimmed = value.trim();
      if (!trimmed) return null;
      // Returns the E.164 form (e.g. "+15555555555") on success,
      // or `null` when the input is unparseable / invalid. We
      // round-trip through `null` so the next refine step can
      // distinguish "user typed something invalid" from "user
      // left field blank".
      const normalized = normalizeInvitePhone(trimmed);
      // Surface the raw trimmed input back into refine() if
      // normalize fails — that way the refine sees a non-empty
      // string and can fail with the right message.
      return normalized ?? trimmed;
    },
    z
      .union([z.string(), z.null()])
      .refine(
        (value) => {
          if (value === null) return true;
          // After preprocess, a valid number is already in E.164
          // (starts with `+`). Anything else is the raw input we
          // surfaced back so we can reject.
          return value.startsWith('+');
        },
        { message: INVITE_PHONE_ERROR },
      )
      .transform((value) => (value === null ? null : value)),
  ),
  account_type: accountTypeEnum,
  consent_contact: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm we can contact you.' }),
  }),
  consent_sms: z.boolean().default(false),
  // Honeypot — silently accepted at the schema layer so the server
  // action can decide what to do without leaking a distinguishable
  // error message to bots. The earlier `.max(0)` rule emitted a
  // unique "Submission looks invalid." copy whenever the field was
  // filled, which told the bot exactly which input to skip on the
  // next pass. We now accept any value here and let the action
  // return a uniform `success` state for any non-empty submission —
  // bots can't tell the trap apart from a real signup.
  company: z.string().optional(),
  // Attribution channel — `?source=…` from the public URL.
  // Allow-listed: unknown / stale values are coerced to `null`
  // instead of rejected, so a malformed QR code can't break intake.
  source: z.preprocess(
    (value) => parseInviteSource(value),
    z.union([z.enum(INVITE_SOURCES), z.null()]),
  ),
  // Opaque metadata captured client-side or from headers.
  source_path: z.string().max(2000).nullable().optional(),
  referrer: z.string().max(2000).nullable().optional(),
  utm_source: z.string().max(200).nullable().optional(),
  utm_medium: z.string().max(200).nullable().optional(),
  utm_campaign: z.string().max(200).nullable().optional(),
  utm_content: z.string().max(200).nullable().optional(),
  utm_term: z.string().max(200).nullable().optional(),
});

export type InviteSubmissionInput = z.infer<typeof InviteSubmissionInput>;

/* -------------------- Admin status mutation -------------------- */

/**
 * Admin-side mutation schema. Only `status` is editable today; the
 * `last_admin_note` field is reserved for a future review-notes UI
 * but already validated here so it doesn't need a separate schema.
 */
export const InviteStatusUpdateInput = z.object({
  id: z.string().uuid(),
  status: inviteStatusEnum,
  last_admin_note: z
    .string()
    .trim()
    .max(2000)
    .nullable()
    .optional(),
});

export type InviteStatusUpdateInput = z.infer<typeof InviteStatusUpdateInput>;

/* -------------------- Admin hard delete -------------------- */

/**
 * Admin hard-delete schema for `early_invite_requests`.
 *
 * # Why hard delete (vs the archived status)
 *
 * `archived` is the soft-delete bin — the row stays around so the
 * lead history is preserved as an attribution record (especially
 * for converted rows the future signup converter touches). Hard
 * delete is the "GDPR-style erase, this row should not exist"
 * tool: contact-list cleanups, dedup mistakes, test rows, or a
 * lead asking to be removed from the system entirely. Both tools
 * live in the admin row-action menu.
 *
 * The action gates on a confirmation step in the client; this
 * schema only validates that `id` is a UUID so a malformed POST
 * can't reach the DELETE.
 */
export const InviteDeleteInput = z.object({
  id: z.string().uuid(),
});

export type InviteDeleteInput = z.infer<typeof InviteDeleteInput>;
