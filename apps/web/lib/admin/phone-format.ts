/**
 * Phone normalization for admin profiles.
 *
 * Stored value: E.164 (`+[1-9]` + 6–14 digits).
 * US UX: type/edit as `+1 (555) 555-0100`.
 */

const E164_REGEX = /^\+[1-9]\d{6,14}$/;

/** Parse pasted or typed US-heavy input to E.164. */
export function normalizePhoneToE164(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('+')) {
    const digits = trimmed.slice(1).replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) return null;
    if (!/^[1-9]/.test(digits)) return null;
    return `+${digits}`;
  }

  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length === 10) return `+1${digitsOnly}`;
  if (digitsOnly.length === 11 && digitsOnly.startsWith('1')) return `+${digitsOnly}`;

  return null;
}

export function isValidE164(value: string): boolean {
  return E164_REGEX.test(value);
}

/** National US digits (max 10). Strips the trunk `1` from `+1 (…)` so it is never counted as NANP digits. */
export function usDisplayToNationalDigits(display: string): string {
  let d = display.replace(/\D/g, '');
  // Every masked value starts with "+1"; that first digit is country code, not part of the 10-digit NANP number.
  if (d.startsWith('1')) {
    d = d.slice(1);
  }
  return d.slice(0, 10);
}

/** Mask while typing: `+1 (555) 555-0100`. */
export function nationalDigitsToUsDisplay(digits: string): string {
  const d = digits.replace(/\D/g, '').slice(0, 10);
  if (d.length === 0) return '';
  if (d.length <= 3) return '+1 (' + d + (d.length === 3 ? ') ' : '');
  let out = '+1 (' + d.slice(0, 3) + ') ';
  const mid = d.slice(3);
  if (mid.length <= 3) return out + mid;
  return out + mid.slice(0, 3) + '-' + mid.slice(3);
}

/** Prefer US mask when value is `+1` + ten digits; otherwise show E.164. */
export function e164ToUsMask(e164: string): string {
  const n = normalizePhoneToE164(e164.trim());
  if (!n || !n.startsWith('+1') || n.length !== 12) return e164.trim();
  return nationalDigitsToUsDisplay(n.slice(2));
}
