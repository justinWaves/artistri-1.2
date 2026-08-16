import {
  AsYouType,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';

/**
 * Phone helpers for the invite intake.
 *
 * Single source of truth shared by:
 *   - The client form (live formatting + blur validation).
 *   - The server action (final validation + E.164 normalisation).
 *
 * Defaults to US (`'US'`) parsing because that is our launch
 * geography. We accept international numbers when the user types a
 * leading `+` — `libphonenumber-js` derives the country code from
 * the prefix and the `defaultCountry` is ignored.
 *
 * # Why libphonenumber-js
 *
 * The Google libphonenumber port is the industry-standard for both
 * formatting and validation. The `min` bundle (the default export
 * here) is ~75 KB gzipped — fine for a single-page intake but
 * something we'd revisit if we ever inline this into the marketing
 * shell or any high-traffic dashboard.
 */

const DEFAULT_COUNTRY: CountryCode = 'US';

/**
 * Format a free-text phone string for live display in an input.
 *
 * Drives the controlled input as the user types. Behaviour:
 *
 *   - Empty input stays empty (so the placeholder remains visible).
 *   - "5555555555" → "(555) 555-5555"  (US national)
 *   - "+15555555555" → "+1 555 555 5555" (international)
 *   - Mid-typing values render the closest valid prefix
 *     (e.g. "555555" → "(555) 555").
 *
 * `AsYouType` is intentionally lenient — it never throws, it just
 * stops formatting mid-stream when the digits diverge from any
 * known pattern. That's what we want for live input.
 */
export function formatInvitePhoneInput(
  input: string,
  country: CountryCode = DEFAULT_COUNTRY,
): string {
  if (!input) return '';
  // `AsYouType` ignores spaces but preserves `+` for international.
  const formatter = new AsYouType(country);
  return formatter.input(input);
}

/**
 * Parse a free-text phone string into E.164 (e.g. `+15555555555`).
 *
 * Returns `null` when:
 *   - The input is empty / whitespace only.
 *   - The number cannot be parsed at all.
 *   - The number parses but its length / shape is not plausible
 *     for the resolved country.
 *
 * E.164 is what we persist to `early_invite_requests.phone` so that
 * sort, dedup, and any future SMS/CRM integration sees a single
 * canonical form.
 *
 * # Why `isPossible()` and not `isValid()`
 *
 * `isValid()` applies strict NANP / regional rules: area-code
 * registry membership, reserved ranges, prefix legality, etc. Two
 * problems for an opt-in invite list:
 *
 *   1. The entire `(555) XXX-XXXX` NANP range is reserved as
 *      fictional and rejected by `isValid()`. The form's own
 *      placeholder is `(555) 555-5555` — anyone who copied the
 *      placeholder, or used `555` while testing, would hit "not
 *      valid". That's the bug this turn fixes.
 *
 *   2. False negatives on real numbers (newly-issued area codes,
 *      regional carriers, etc.) are worse UX than persisting an
 *      occasional unreachable line. We are not auto-dialing these
 *      contacts — strict validation pays for itself only at the
 *      moment of an actual SMS/voice send.
 *
 * `isPossible()` is the standard libphonenumber-js call for opt-in
 * lead capture: it confirms the digit count is plausible for the
 * detected country and rejects obvious garbage ("12", "abc"), but
 * accepts the placeholder pattern and any reasonable real number.
 */
export function normalizeInvitePhone(
  input: string | null | undefined,
  country: CountryCode = DEFAULT_COUNTRY,
): string | null {
  if (!input) return null;
  const trimmed = String(input).trim();
  if (!trimmed) return null;
  try {
    const parsed = parsePhoneNumberFromString(trimmed, country);
    if (!parsed) return null;
    if (!parsed.isPossible()) return null;
    return parsed.number;
  } catch {
    // libphonenumber-js shouldn't throw on bad input (it returns
    // undefined), but we wrap defensively so a malformed unicode
    // string can never crash the action.
    return null;
  }
}

/**
 * Lightweight validity check used by the form to decide:
 *   - whether to enable the SMS-consent checkbox
 *   - whether to surface an inline blur error
 *   - whether to enable the submit button
 *
 * Returns `'empty'` when nothing has been typed (caller treats as
 * "not yet a problem"); `'valid'` when E.164 parses cleanly;
 * `'invalid'` otherwise (caller surfaces the error).
 */
export type PhoneValidity = 'empty' | 'valid' | 'invalid';

export function validateInvitePhone(
  input: string | null | undefined,
  country: CountryCode = DEFAULT_COUNTRY,
): PhoneValidity {
  if (!input) return 'empty';
  const trimmed = String(input).trim();
  if (!trimmed) return 'empty';
  return normalizeInvitePhone(trimmed, country) ? 'valid' : 'invalid';
}

/** Single canonical error string — keep in sync with the spec copy. */
export const INVITE_PHONE_ERROR =
  'Enter a valid phone number, or leave this blank.';

/**
 * Compute the next display value for the phone input as the user
 * types, handling a subtle "stalled deletion" trap.
 *
 * # The bug this fixes
 *
 * `AsYouType` re-derives the formatted output from the surviving
 * digits on every keystroke. That's the right behaviour while the
 * user is typing forward, but it makes backspace appear to get
 * stuck at formatting punctuation:
 *
 *   State    : `(555)`              (raw=5 chars, digits=`555`)
 *   Backspace: raw → `(555`         (4 chars)
 *   Reformat : `(555` → `(555)`     (formatter re-adds the paren)
 *   Result   : state never changes — deletion is stalled at `)`.
 *
 * Friends beta-testing on iOS hit this on the closing paren and
 * the area-code separator. They could only "unstick" by selecting
 * the whole field or by toggling input modes.
 *
 * # The fix
 *
 * If the raw input shrank but the reformatted output equals the
 * previous display, we know the formatter rebuilt the same string
 * from the surviving digits — i.e. the user deleted a formatting
 * char. In that case strip one digit from the previous display
 * and reformat. Deletion makes progress past the punctuation,
 * matching the user's intent.
 *
 * Forward-typing, paste, and mid-string edits flow through the
 * normal `formatInvitePhoneInput` path.
 */
export function nextInvitePhoneDisplay(
  prevDisplay: string,
  rawInput: string,
  country: CountryCode = DEFAULT_COUNTRY,
): string {
  const next = formatInvitePhoneInput(rawInput, country);
  if (
    rawInput.length < prevDisplay.length &&
    next === prevDisplay
  ) {
    const digits = prevDisplay.replace(/\D/g, '').slice(0, -1);
    return formatInvitePhoneInput(digits, country);
  }
  return next;
}
