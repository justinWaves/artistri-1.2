/**
 * Client-safe constants + types for the admin Invite List.
 *
 * # Why this exists
 *
 * `apps/web/lib/admin/invite-queries.ts` is gated by `import
 * 'server-only';` because it instantiates the service-role Supabase
 * client. Anything that file imports — even a tiny constant — cannot
 * appear in a client bundle: Next.js will fail the build with the
 * "You're importing a component that needs server-only" webpack
 * error.
 *
 * The Invite List's client components (`InvitePagination`,
 * `InviteListToolbar`) need two things from the server module:
 *
 *   1. The `InviteListTotal` and `InviteListSort` types, so they
 *      can type props passed in from the server component.
 *   2. The `INVITE_PAGE_SIZE_OPTIONS` tuple, so the page-size
 *      `<select>` and `parsePageSize` can stay in lockstep.
 *
 * Types are erased at compile time and would import cleanly via
 * `import type` — but a *runtime* value import pulls the whole
 * `server-only` module into the client bundle. So we keep both the
 * value and its sibling types in this neutral file, and have
 * `invite-queries.ts` re-export from here. Single source of truth,
 * no duplication, no server-only contamination on the client.
 */

import type { InviteStatus } from '@/lib/invite/schema';

/** Tuple-typed for `as const` narrowing in `parsePageSize`. */
export const INVITE_PAGE_SIZE_OPTIONS = [25, 50, 100] as const;

export const DEFAULT_INVITE_PAGE_SIZE = 25;
export const MAX_INVITE_PAGE_SIZE = 100;

/**
 * Coerce a `?page=` value into a positive 1-indexed page number.
 *
 * Accepts both raw URL strings and numbers that have already been
 * through a parse pass. The page component parses URL params before
 * calling `listInviteRequests`, which normalises its inputs again —
 * a string-only parser silently reset every already-parsed number
 * back to page 1, which is exactly the bug that froze the Next
 * button (#15). Falls back to 1 for anything unusable.
 */
export function parsePage(input: unknown): number {
  const n =
    typeof input === 'string'
      ? Number.parseInt(input, 10)
      : typeof input === 'number'
        ? Math.trunc(input)
        : NaN;
  return Number.isFinite(n) && n > 0 ? n : 1;
}

/**
 * Coerce a `?pageSize=` value into a sane rows-per-page count.
 * Accepts strings and numbers for the same double-parse reason as
 * {@link parsePage}. Snaps to the canonical sizes; other values
 * clamp to `[1, MAX_INVITE_PAGE_SIZE]`.
 */
export function parsePageSize(input: unknown): number {
  const n =
    typeof input === 'string'
      ? Number.parseInt(input, 10)
      : typeof input === 'number'
        ? Math.trunc(input)
        : NaN;
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_INVITE_PAGE_SIZE;
  if ((INVITE_PAGE_SIZE_OPTIONS as readonly number[]).includes(n)) return n;
  return Math.max(1, Math.min(n, MAX_INVITE_PAGE_SIZE));
}

/**
 * Sort key surfaced by the toolbar's Sort dropdown.
 *
 *   - `'newest'`  — `created_at desc, id desc` (default)
 *   - `'oldest'`  — `created_at asc,  id asc`
 *   - `'updated'` — `updated_at desc, id desc` (recently mutated)
 */
export type InviteListSort = 'newest' | 'oldest' | 'updated';

export const INVITE_LIST_SORTS = ['newest', 'oldest', 'updated'] as const;

/**
 * Total-count carrier returned from `listInviteRequests`.
 *
 * `isEstimate=true` when the row count came from the planner's
 * `pg_class.reltuples` row estimate instead of a `count(*)` query.
 * Surfaces as a `≈` prefix in the UI so admins know the number is
 * fuzzy. Filtered views always return exact counts.
 */
export interface InviteListTotal {
  value: number;
  isEstimate: boolean;
}

/**
 * Reconcile the list total from whichever count source ran.
 *
 * Exact counts pass through untouched. The estimate path reconciles
 * against what the page fetch actually returned, so a stale
 * `pg_class.reltuples` can never inflate `pageCount` and light up
 * Next past the real end of the list:
 *
 *   - Short page (some rows, fewer than `pageSize`) → that IS the
 *     end of the list; pin the exact total and drop the `≈`.
 *   - Empty page 1 → the view is empty; total is exactly 0.
 *   - Empty page past 1 → we overshot; the true total can't reach
 *     this page's offset, so cap the estimate below it (Next and
 *     the current page then land beyond `pageCount` and disable).
 *   - Full page → trust the estimate, but never report less than
 *     the rows already proven to exist.
 */
export function resolveInviteListTotal(args: {
  useEstimate: boolean;
  estimatedTotal: number;
  exactCount: number | null;
  page: number;
  pageSize: number;
  rowsOnPage: number;
}): InviteListTotal {
  const { useEstimate, estimatedTotal, exactCount, page, pageSize, rowsOnPage } =
    args;
  if (!useEstimate) {
    return { value: exactCount ?? 0, isEstimate: false };
  }
  const from = (page - 1) * pageSize;
  if (rowsOnPage > 0 && rowsOnPage < pageSize) {
    return { value: from + rowsOnPage, isEstimate: false };
  }
  if (rowsOnPage === 0) {
    if (page === 1) return { value: 0, isEstimate: false };
    return { value: Math.min(estimatedTotal, from), isEstimate: true };
  }
  return { value: Math.max(estimatedTotal, from + rowsOnPage), isEstimate: true };
}

/**
 * Re-exported `InviteStatus` for client modules that only need the
 * literal-string union and shouldn't reach into the server-only
 * query layer just for a type.
 */
export type { InviteStatus };
