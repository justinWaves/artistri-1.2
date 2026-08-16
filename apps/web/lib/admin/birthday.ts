/**
 * Birthday helpers for profile forms (HTML date input ↔ Postgres `date`).
 */

/** True when `YYYY-MM-DD` is a real calendar date (not Feb 31, etc.). */
export function isValidCalendarDateYmd(ymd: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return false;
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * Empty → `undefined`. Valid `YYYY-MM-DD` → that string.
 * Anything else non-empty → `'invalid'` (Zod can map to a friendly error).
 */
export function parseBirthdayFromForm(value: unknown): string | undefined | 'invalid' {
  if (value == null) return undefined;
  if (typeof value !== 'string') return 'invalid';
  const t = value.trim();
  if (!t) return undefined;
  const day = t.includes('T') ? t.slice(0, 10) : t.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return 'invalid';
  if (!isValidCalendarDateYmd(day)) return 'invalid';
  return day;
}
