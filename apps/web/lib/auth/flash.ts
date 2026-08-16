/**
 * Flash signals — one-shot toast notifications across server-side
 * redirects.
 *
 * # The problem
 *
 * Server actions that call `redirect()` do a full server-side
 * navigation. The browser tears down the React tree, Sonner's
 * in-memory toast queue is wiped, and any `toast.success(...)` we
 * fired on the action's success branch never gets a chance to
 * render on the destination page.
 *
 * # The fix
 *
 * Append a small flash key to the redirect URL. A client component
 * (`<FlashToasts />`, mounted in `app/layout.tsx`) reads the key on
 * the destination page, fires the corresponding toast, then strips
 * the key from the URL via `router.replace` so a refresh doesn't
 * re-fire the toast.
 *
 * # Why a fixed enum
 *
 * Keeping the set of flash keys small and centralised here means
 * we never end up with `?toast=Welcome%20back%21` style URLs
 * (open-toast injection vector + ugly), and the destination
 * component knows the entire set of cases to handle.
 */

export const FLASH_KEYS = {
  signedIn: 'signedIn',
  signedOut: 'signedOut',
} as const;

export type FlashKey = (typeof FLASH_KEYS)[keyof typeof FLASH_KEYS];

/**
 * Returns `path` with `?<key>=1` appended. Preserves any existing
 * query string + hash on the path.
 *
 * Works on relative paths (`/admin`, `/discover?tab=art`) — we
 * don't need an absolute URL because the helper is purely string
 * manipulation. Hash fragments are preserved so deep-link
 * destinations like `/works/foo#editions` keep working.
 */
export function appendFlash(path: string, key: FlashKey): string {
  // Split off the hash first so it ends up at the end after we
  // re-concatenate. URL pseudocode: <base>?<query>#<hash>
  const hashIdx = path.indexOf('#');
  const hash = hashIdx >= 0 ? path.slice(hashIdx) : '';
  const withoutHash = hashIdx >= 0 ? path.slice(0, hashIdx) : path;

  const queryIdx = withoutHash.indexOf('?');
  const base = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
  const queryString = queryIdx >= 0 ? withoutHash.slice(queryIdx + 1) : '';

  const params = new URLSearchParams(queryString);
  params.set(key, '1');

  return `${base}?${params.toString()}${hash}`;
}
