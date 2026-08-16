import 'server-only';

/**
 * Request-IP helpers shared by server actions that rate-limit or audit by
 * origin (public invite intake, auth sign-in).
 *
 * These are the single source of truth for how we read the client IP from
 * forwarded headers and how we mask it before logging — keep both flows in
 * sync so a change to the trust model (e.g. a new proxy header) applies
 * everywhere at once.
 */

/**
 * Pull the originating request IP from forwarded-for headers.
 *
 * Preference order:
 *   1. `x-vercel-forwarded-for` — set by Vercel's edge, hardest to spoof.
 *   2. `x-real-ip` — single-value, set by many proxies.
 *   3. `x-forwarded-for` — a client can prepend to it, but it's still useful
 *      when 1 and 2 are absent (e.g. local dev behind a tunnel).
 *
 * Returns `null` when no header carries a value — callers fall back to a
 * shared bucket in that case rather than a per-call random key.
 */
export function extractRequestIp(h: Headers): string | null {
  const vci = h.get('x-vercel-forwarded-for');
  if (vci) {
    const first = vci.split(',')[0]?.trim();
    if (first) return first;
  }
  const xri = h.get('x-real-ip');
  if (xri && xri.trim()) return xri.trim();
  const xff = h.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  return null;
}

/**
 * Mask an IP for logging — keep enough to correlate abuse without recording
 * a full address. IPv4 drops the last octet; IPv6 keeps the first 3 groups.
 */
export function maskIp(ip: string | null): string {
  if (!ip) return '(none)';
  if (ip.includes(':')) {
    const groups = ip.split(':');
    return [...groups.slice(0, 3), 'x'].join(':');
  }
  const octets = ip.split('.');
  if (octets.length === 4) return [octets[0], octets[1], octets[2], 'x'].join('.');
  return '(masked)';
}
