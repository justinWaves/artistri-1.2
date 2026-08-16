/**
 * Single source of truth for "is this `?redirect=` value safe?"
 *
 * Used by:
 *
 *   - Page components that read `searchParams.redirect`
 *     (`app/page.tsx`, `app/sign-in/page.tsx`,
 *      `app/(admin-auth)/admin/sign-in/page.tsx`,
 *      `app/auth/callback/route.ts`).
 *
 *   - Server actions that accept `redirect` from a hidden form
 *     field (`lib/auth/actions.ts`'s `signInWithMagicLink` and
 *     `signInWithPassword`). Without this central check the
 *     server action's Zod schema would only enforce
 *     `startsWith('/')`, which lets `//evil.com` slip through.
 *
 * Rules — a redirect target is "safe" if and only if:
 *
 *   1. It is a non-empty string after trim.
 *   2. It is no longer than `MAX_LEN`.
 *   3. It begins with a single `/`. This rejects:
 *        - absolute URLs:        `https://evil.com`
 *        - `javascript:` URLs:   `javascript:alert(1)`
 *        - relative paths:       `foo`
 *        - empty values:         `""`
 *   4. It does NOT begin with `//`. This rejects protocol-relative
 *      URLs (`//evil.com`) which the browser would resolve to
 *      `https://evil.com`.
 *   5. It does NOT begin with `/\\` (`/\evil.com`), which some
 *      browsers historically resolved as a network path. Cheap
 *      defense-in-depth.
 *
 * The function is intentionally string-in / string-or-null-out and
 * has no `URL`-parsing dependency so it works in middleware,
 * server actions, RSC, and route handlers identically.
 */

const MAX_LEN = 500;

export function isSafeInternalRedirect(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length === 0) return false;
  if (trimmed.length > MAX_LEN) return false;
  if (!trimmed.startsWith('/')) return false;
  if (trimmed.startsWith('//')) return false;
  if (trimmed.startsWith('/\\')) return false;
  return true;
}

/**
 * Convenience: returns the trimmed value if safe, otherwise
 * `undefined`. Use at the call site instead of repeating the
 * inline ternary.
 */
export function parseSafeRedirect(value: unknown): string | undefined {
  if (!isSafeInternalRedirect(value)) return undefined;
  return value.trim();
}
