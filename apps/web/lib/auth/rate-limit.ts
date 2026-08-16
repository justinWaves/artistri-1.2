import 'server-only';

/**
 * In-memory sliding-window rate limiter for authentication server actions
 * (password sign-in, magic-link send).
 *
 * # Why this exists
 *
 * Supabase enforces its own auth rate limits server-side, but they are
 * generous and global. This adds a per-IP app-layer floor so a single
 * attacker curl-looping `signInWithPassword` (credential stuffing) or
 * `signInWithMagicLink` (email bombing / send-cost abuse) is throttled at
 * our edge before it reaches Supabase.
 *
 * # Same caveat as the invite limiter
 *
 * This is in-process memory, so it is per-Lambda: a bot rotating across
 * instances/regions partially bypasses it. That is acceptable as a floor;
 * distributed brute force is Supabase's and (eventually) a shared-store
 * limiter's job. The public API (`checkAuthRateLimit(key, kind)`) is narrow
 * so swapping in Upstash / Vercel KV is a single-file change. See
 * `lib/invite/rate-limit.ts` for the sibling implementation.
 */

type AuthAction = 'password' | 'magic_link';

interface Budget {
  windowMs: number;
  limit: number;
}

// Password: tolerate a few typos, throttle stuffing. Magic-link: tighter, it
// triggers an outbound email each time, so abuse has real send cost.
const BUDGETS: Record<AuthAction, Budget> = {
  password: { windowMs: 15 * 60_000, limit: 10 },
  magic_link: { windowMs: 15 * 60_000, limit: 5 },
};

/** Defensive upper bound on tracked keys before opportunistic eviction. */
const MAX_ENTRIES = 20_000;

/** Per-key list of recent attempt timestamps (newest last). */
const buckets = new Map<string, number[]>();

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Record an attempt for `key` under the budget for `kind` and report whether
 * it stays within the rolling window.
 *
 * `key` is typically the request IP (optionally combined with the email).
 * Pass a stable fallback (e.g. `'no-ip'`) when the IP is unavailable so all
 * unknown-origin traffic shares one bucket rather than escaping the limit via
 * a per-call random key.
 */
export function checkAuthRateLimit(key: string, kind: AuthAction): RateLimitResult {
  const { windowMs, limit } = BUDGETS[kind];
  const now = Date.now();
  const cutoff = now - windowMs;
  // Namespace the bucket by action so password and magic-link budgets are
  // independent for the same IP.
  const bucketKey = `${kind}:${key}`;

  // Opportunistic sweep only when the map is unhealthy — keeps the common
  // path O(1) instead of O(n) per call.
  if (buckets.size > MAX_ENTRIES) {
    for (const [k, times] of buckets) {
      const live = times.filter((t) => t > cutoff);
      if (live.length === 0) buckets.delete(k);
      else buckets.set(k, live);
    }
  }

  const existing = buckets.get(bucketKey) ?? [];
  const recent = existing.filter((t) => t > cutoff);

  if (recent.length >= limit) {
    const oldest = recent[0]!;
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
    };
  }

  recent.push(now);
  buckets.set(bucketKey, recent);
  return { ok: true, remaining: limit - recent.length, retryAfterSeconds: 0 };
}

/** Test-only reset to isolate buckets between cases. */
export function __resetAuthRateLimitForTests(): void {
  buckets.clear();
}
