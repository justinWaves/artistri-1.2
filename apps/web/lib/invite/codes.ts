import { randomBytes } from 'node:crypto';

/**
 * Invite-code helpers — pure logic shared by admin minting (WS2)
 * and onboarding redemption (WS3).
 *
 * Codes are opaque, URL-safe, and case-insensitive when compared.
 */

/** Alphabet without ambiguous characters (0/O, 1/I/L). */
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Generate an unguessable invite code (e.g. `K7M2-QH9P-XW4R`).
 * ~60 bits of entropy with the current length.
 */
export function generateInviteCode(): string {
  const bytes = randomBytes(12);
  let raw = '';
  for (let i = 0; i < bytes.length; i++) {
    raw += CODE_ALPHABET[bytes[i]! % CODE_ALPHABET.length]!;
  }
  // 12 chars → three groups of 4 for copy/paste readability
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

/** Normalize a typed/pasted code for lookup (strip spaces/dashes, upper). */
export function normalizeInviteCode(input: string): string {
  return input.trim().toUpperCase().replace(/[\s-]+/g, '');
}

/** Format a stored code for display / links (re-insert dashes). */
export function formatInviteCodeForDisplay(storedOrRaw: string): string {
  const n = normalizeInviteCode(storedOrRaw);
  if (n.length !== 12) return n;
  return `${n.slice(0, 4)}-${n.slice(4, 8)}-${n.slice(8, 12)}`;
}

/** Canonical storage form — dashed uppercase (matches generator). */
export function canonicalizeInviteCode(input: string): string {
  return formatInviteCodeForDisplay(input);
}

export function buildInviteSignupUrl(code: string, appBaseUrl: string): string {
  const base = appBaseUrl.replace(/\/$/, '');
  const formatted = canonicalizeInviteCode(code);
  return `${base}/signup?invite=${encodeURIComponent(formatted)}`;
}

export function normalizeEmailForInvite(email: string): string {
  return email.trim().toLowerCase();
}

export type InviteCodeValidationReason =
  | 'not_found'
  | 'revoked'
  | 'redeemed'
  | 'email_mismatch'
  | 'invalid_code'
  | 'wrong_account_type';

export interface InviteCodeRowForValidation {
  invite_code: string | null;
  invite_code_revoked_at: string | null;
  invite_code_redeemed_at: string | null;
  email_normalized: string;
  /** Present when validating creator (or other role) onboarding. */
  account_type?: string | null;
}

/**
 * Validate that `code` + `email` may redeem against `row`.
 * Pure — no DB. Caller loads the row by normalized code first.
 */
export function validateInviteCodeRedemption(args: {
  row: InviteCodeRowForValidation | null;
  code: string;
  email: string;
  /** When set, row.account_type must match (WS3 creator onboarding). */
  expectedAccountType?: string;
}): { ok: true } | { ok: false; reason: InviteCodeValidationReason } {
  const codeNorm = normalizeInviteCode(args.code);
  if (codeNorm.length < 8) {
    return { ok: false, reason: 'invalid_code' };
  }
  if (!args.row || !args.row.invite_code) {
    return { ok: false, reason: 'not_found' };
  }
  if (normalizeInviteCode(args.row.invite_code) !== codeNorm) {
    return { ok: false, reason: 'not_found' };
  }
  if (args.row.invite_code_revoked_at) {
    return { ok: false, reason: 'revoked' };
  }
  if (args.row.invite_code_redeemed_at) {
    return { ok: false, reason: 'redeemed' };
  }
  if (
    normalizeEmailForInvite(args.email) !==
    normalizeEmailForInvite(args.row.email_normalized)
  ) {
    return { ok: false, reason: 'email_mismatch' };
  }
  if (
    args.expectedAccountType &&
    args.row.account_type !== args.expectedAccountType
  ) {
    return { ok: false, reason: 'wrong_account_type' };
  }
  return { ok: true };
}
