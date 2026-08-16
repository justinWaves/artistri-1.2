import 'server-only';

/**
 * In-memory sliding-window rate limiter for the public `/invite`
 * submission action.
 *
 * # Posture
 *
 * Bot pressure on the public invite form was previously held off by
 * a leaky honeypot and nothing else. This module adds a soft floor:
 * five submissions per IP per minute, generic error on excess.
 *
 * # Why in-memory (not Upstash / Vercel KV) for now
 *
 * Vercel serverless instances are warm-isolated, so a single bot
 * hammering one Lambda will hit the per-process counter and get
 * throttled immediately. A bot rotating across Lambdas / regions
 * will partially bypass it — but distributed bot pressure is far
 * less common against a private-beta intake than a single attacker
 * curl-looping the action URL.
 *
 * When we have real bot telemetry (or just before opening the form
 * to high-volume public marketing), swap the underlying store for
 * Upstash Ratelimit or Vercel KV. The public API of this module
 * (`checkInviteRateLimit(key) -> RateLimitResult`) is intentionally
 * narrow so the swap is a single-file change.
 *
 * # Memory bound
 *
 * The bucket map is capped at `MAX_ENTRIES`. When it grows past the
 * cap we sweep on the next call, dropping any bucket whose only
 * timestamps fall outside the active window. This is a defensive
 * upper bound so a flood of distinct IPs can't OOM the process.
 *
 * # Privacy
 *
 * IPs live only in process memory and are evicted on natural Lambda
 * recycling. Nothing here writes to disk or to logs.
 */

/** Rolling window for the per-key submission count. */
const WINDOW_MS = 60_000;

/** Max submissions per key inside the window. */
const LIMIT = 5;

/**
 * Upper bound on tracked keys before opportunistic eviction kicks
 * in. Sized so a steady real-traffic background stays well under
 * the cap, while making OOM via key-flooding implausible.
 */
const MAX_ENTRIES = 10_000;

/** Per-key list of recent submission timestamps (newest last). */
const buckets = new Map<string, number[]>();

export interface RateLimitResult {
  /** True if the request is within the per-key budget. */
  ok: boolean;
  /** Remaining attempts in the current window when `ok` is true. */
  remaining: number;
  /**
   * When `ok` is false, the number of seconds until the oldest
   * counted submission falls out of the window. Useful for an
   * eventual `Retry-After` header; the action does not surface it
   * to the client today (we keep the error generic).
   */
  retryAfterSeconds: number;
}

/**
 * Record an attempted submission for `key` and return whether it
 * stays within the rolling budget.
 *
 * `key` is typically the request IP. Pass a stable fallback (e.g.
 * `'unknown'`) when the IP is unavailable — that bucket becomes a
 * shared "anonymous" slot rather than degenerating to "everyone is
 * counted together" via a per-call random key.
 */
export function checkInviteRateLimit(key: string): RateLimitResult {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  // Opportunistic sweep when we exceed the size cap. We don't iterate
  // every call because that turns every submission into an O(n) op
  // — the sweep only runs once the map is unhealthy.
  if (buckets.size > MAX_ENTRIES) {
    for (const [k, times] of buckets) {
      const live = times.filter((t) => t > cutoff);
      if (live.length === 0) buckets.delete(k);
      else buckets.set(k, live);
    }
  }

  const existing = buckets.get(key) ?? [];
  const recent = existing.filter((t) => t > cutoff);

  if (recent.length >= LIMIT) {
    // `recent[0]` is the oldest live entry; once it slides past the
    // window the caller will be allowed in again.
    const oldest = recent[0]!;
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000)),
    };
  }

  recent.push(now);
  buckets.set(key, recent);
  return {
    ok: true,
    remaining: LIMIT - recent.length,
    retryAfterSeconds: 0,
  };
}

/**
 * Test-only reset. Not exported from the package barrel. Used by
 * unit tests to keep buckets isolated between cases.
 */
export function __resetInviteRateLimitForTests(): void {
  buckets.clear();
}
