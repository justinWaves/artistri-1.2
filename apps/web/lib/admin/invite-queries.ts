import 'server-only';

import { getSupabaseServiceRole } from '@/lib/supabase/server';
import {
  ACCOUNT_TYPES,
  INVITE_STATUSES,
  type InviteSource,
  type InviteStatus,
} from '@/lib/invite/schema';
import type { AccountType } from '@artistri/product-types';
import {
  DEFAULT_INVITE_PAGE_SIZE,
  INVITE_LIST_SORTS,
  INVITE_PAGE_SIZE_OPTIONS,
  MAX_INVITE_PAGE_SIZE,
  parsePage,
  parsePageSize,
  resolveInviteListTotal,
  type InviteListSort,
  type InviteListTotal,
} from '@/lib/admin/invite-list-shared';

// Re-export the client-safe constants + types so existing imports
// from `@/lib/admin/invite-queries` keep working. The actual source
// of truth lives in `./invite-list-shared` — see that file's
// doc-comment for the server-only-contamination rationale.
// `parsePage` / `parsePageSize` / `resolveInviteListTotal` moved
// there too so their pure logic is unit-testable without dragging
// the server-only Supabase client into Vitest.
export {
  DEFAULT_INVITE_PAGE_SIZE,
  INVITE_LIST_SORTS,
  INVITE_PAGE_SIZE_OPTIONS,
  MAX_INVITE_PAGE_SIZE,
  parsePage,
  parsePageSize,
};
export type { InviteListSort, InviteListTotal };

/**
 * Server-side queries for the admin Invite List surface.
 *
 * # Why service-role
 *
 * Admins have an `early_invite_requests_admin_all` RLS policy
 * (see migration 0004) so an authenticated-admin client could
 * read this table directly. We still use the service-role client
 * for two reasons:
 *
 *   1. We will eventually want to JOIN against `profiles` to
 *      compute the "likely converted" indicator. The service-role
 *      client makes that join trivial without re-deriving RLS for
 *      every join target.
 *   2. Mirrors the existing `staff-queries.ts` pattern — admin
 *      data fetchers are service-role; the route guard is the
 *      access boundary, not RLS.
 *
 * **Caller responsibility**: every entry point MUST gate the
 * request with `requireAdmin()` first. The service-role client
 * bypasses RLS, so this module cannot be the access boundary.
 *
 * # Scaling posture (0015)
 *
 * The list is expected to grow from hundreds into the
 * tens-of-thousands and eventually millions of rows. Migration
 * `0015_invite_list_search_indexes.sql` adds:
 *
 *   - `pg_trgm` + a GIN trigram index across
 *     `(name, email_normalized, phone)` so the `.or(...ilike...)`
 *     search keeps planning as an index scan at million-row scale.
 *   - A composite `(created_at desc, id desc)` index for the
 *     canonical list ordering and as the foundation for an
 *     eventual keyset (cursor) migration.
 *   - `admin_get_invite_list_summary()` — replaces the previous
 *     11x COUNT(*) summary fan-out with a single FILTER-aggregate
 *     query.
 *   - `admin_get_invite_list_estimated_total()` — O(1) planner
 *     row-count estimate from `pg_class.reltuples` for the
 *     "≈12,400 total" caption when the table outgrows the
 *     exact-count threshold.
 */

/* -------------------- Public types -------------------- */

export interface InviteRequestRow {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  email: string;
  email_normalized: string;
  phone: string | null;
  account_type: AccountType;
  status: InviteStatus;
  consent_contact: boolean;
  consent_sms: boolean;
  /**
   * Attribution channel from `?source=…` (e.g. `qr`, `business_card`).
   * Allowlist-validated server-side; unknown values are persisted as
   * `null`. Treated as a string here because the column is plain
   * `text` in Postgres — the type narrows to {@link InviteSource}
   * for known values and is `null` otherwise.
   */
  source: InviteSource | string | null;
  source_path: string | null;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  reviewed_at: string | null;
  invited_at: string | null;
  archived_at: string | null;
  converted_at: string | null;
  converted_profile_id: string | null;
  last_admin_note: string | null;
  /** Minted by admin Send invite (migration 0017). Null until invited. */
  invite_code: string | null;
  invite_code_issued_at: string | null;
  invite_code_redeemed_at: string | null;
  invite_code_revoked_at: string | null;
  /**
   * Consent-versioning + audit fields added in migration 0006.
   * Nullable on the column level so legacy rows (and stale-schema
   * fallback writes) don't blow up the typed query.
   *
   * **Not surfaced in the admin UI.** These columns hold the legal
   * record — when a lead opted in and which version of the legal
   * docs they agreed to — and are written on every submission. An
   * earlier iteration of the row-actions menu rendered them as a
   * "Consent" footnote; that block was removed because the menu is
   * verbs-only by design and admins never read these values before
   * actioning a row. Audit lookups should go through a SQL query
   * or a future row-detail drawer.
   */
  consent_contact_at: string | null;
  consent_sms_at: string | null;
  terms_version: string | null;
  privacy_version: string | null;
  /**
   * Captured server-side at submission. Never surfaced verbatim in
   * the public UI; admin surfaces should truncate/redact when
   * displaying (treated as opaque audit trail rather than analytics).
   */
  user_agent: string | null;
}

/**
 * Filter shape consumed by the admin list page.
 *
 * `status === 'all'` and `accountType === 'all'` skip that
 * predicate. `conversion === 'unconverted'` is the default — the
 * admin's primary job is to work the unconverted backlog.
 */
export interface InviteListFilters {
  search?: string | null;
  status?: InviteStatus | 'all';
  accountType?: AccountType | 'all';
  conversion?: 'all' | 'unconverted' | 'converted';
  sort?: InviteListSort;
  /** 1-indexed for URL friendliness. */
  page?: number;
  /** Defaults to {@link DEFAULT_INVITE_PAGE_SIZE}. */
  pageSize?: number;
}

export interface InviteListResult {
  rows: InviteRequestRow[];
  total: InviteListTotal;
  page: number;
  pageSize: number;
  pageCount: number;
  sort: InviteListSort;
  /** Echoed back so the URL can be canonicalised on render. */
  appliedFilters: Required<
    Pick<InviteListFilters, 'status' | 'accountType' | 'conversion'>
  > & { search: string; sort: InviteListSort };
}

/**
 * Below this exact-count threshold the unfiltered total is cheap
 * enough that we run it. Above it, we fall back to the
 * `pg_class.reltuples` estimate (constant time) and surface the
 * "≈" prefix. The threshold is intentionally generous — exact
 * counts on ~10K rows are still sub-50ms on the indexes we have.
 */
const EXACT_COUNT_THRESHOLD = 10_000;

/**
 * Aggregate counts for the page header / status pills. We only
 * compute lightweight COUNT(*) queries here — total time is
 * dominated by the main list query above.
 */
export interface InviteListSummary {
  total: number;
  byStatus: Record<InviteStatus, number>;
  byAccountType: Record<AccountType, number>;
  unconverted: number;
}

/* -------------------- Validation helpers -------------------- */

/**
 * Coerce a free-form string from the URL into a known
 * `InviteStatus`. Falls back to `'all'` for unknown inputs so a
 * stale link in admin chat never explodes the page.
 */
export function parseStatusFilter(input: unknown): InviteStatus | 'all' {
  if (typeof input !== 'string') return 'all';
  if (input === 'all') return 'all';
  return (INVITE_STATUSES as readonly string[]).includes(input)
    ? (input as InviteStatus)
    : 'all';
}

export function parseAccountTypeFilter(input: unknown): AccountType | 'all' {
  if (typeof input !== 'string') return 'all';
  if (input === 'all') return 'all';
  return (ACCOUNT_TYPES as readonly string[]).includes(input)
    ? (input as AccountType)
    : 'all';
}

export function parseConversionFilter(
  input: unknown,
): 'all' | 'unconverted' | 'converted' {
  if (input === 'all') return 'all';
  if (input === 'converted') return 'converted';
  return 'unconverted';
}

export function parseSortFilter(input: unknown): InviteListSort {
  if (input === 'oldest') return 'oldest';
  if (input === 'updated') return 'updated';
  return 'newest';
}

/* -------------------- Queries -------------------- */

/**
 * Paginated, filtered fetch for the admin Invite List page.
 *
 * # Search
 *
 * Free-text search matches name, email, or phone — we use Supabase's
 * `.or(...)` with `ilike` patterns (`*` for prefix/suffix wildcards).
 * Email and phone are case-insensitive by convention; name is
 * `ilike`. The match column count is capped to those three so a
 * pasted essay can't fan out into a slow query.
 *
 * The GIN trigram index added in migration 0015 makes the
 * `ilike '%substring%'` query plannable as an index scan even at
 * million-row scale — without that index every keystroke became
 * a full table scan.
 *
 * # Pagination
 *
 * `range(from, to)` is inclusive on both ends in PostgREST. We use
 * a **hybrid exact/estimated total**:
 *
 *   - If any filter is active, use `count: 'exact'` (filters can
 *     collapse a million-row table to dozens of matches, so the
 *     count is cheap and we need the precise pageCount).
 *   - If unfiltered AND the planner estimates more than
 *     `EXACT_COUNT_THRESHOLD` rows, return the estimate and skip
 *     the exact count entirely.
 *   - Otherwise run the exact count.
 *
 * Surfaces the choice via `total.isEstimate` so the UI can render
 * a "≈" prefix when the number is fuzzy.
 */
export async function listInviteRequests(
  filters: InviteListFilters = {},
): Promise<InviteListResult> {
  const supabase = getSupabaseServiceRole();

  const status = parseStatusFilter(filters.status);
  const accountType = parseAccountTypeFilter(filters.accountType);
  const conversion = parseConversionFilter(filters.conversion);
  const sort = parseSortFilter(filters.sort);
  const page = parsePage(filters.page);
  const pageSize = parsePageSize(filters.pageSize);
  // Cap free-text search at a sane upper bound. The surface is admin-
  // only, so the risk is "an operator pastes a wall of text and the
  // ilike fan-out chews up DB time", not adversarial. 200 chars is
  // well beyond any plausible name / email / phone fragment a human
  // would type.
  const search = (filters.search ?? '').trim().slice(0, 200);

  // Compose predicates first so we know whether any filter is active
  // before deciding count: 'exact' vs 'planned' (estimate-only).
  const hasSearch = search.length > 0;
  const hasStatusFilter = status !== 'all';
  const hasAccountFilter = accountType !== 'all';
  // 'unconverted' is the default conversion filter — applying it
  // doesn't count as "user narrowed the view" for the purposes of
  // count routing. ('all' and 'converted' do.)
  const hasConversionFilter = conversion !== 'unconverted';
  const anyFilterActive =
    hasSearch || hasStatusFilter || hasAccountFilter || hasConversionFilter;

  // Decide the count strategy *before* running the list query so we
  // can issue them in parallel. For the no-filter big-table case
  // we use the planner estimate; everything else runs exact.
  let estimatedTotalPromise: Promise<number> | null = null;
  let useEstimate = false;
  if (!anyFilterActive) {
    estimatedTotalPromise = getInviteListEstimatedTotal();
  }

  const buildBaseQuery = (opts: {
    count: 'exact' | null;
    /** head=true fetches only the count, no rows. */
    head?: boolean;
  }) => {
    let q =
      opts.count === null
        ? supabase.from('early_invite_requests').select('*')
        : supabase
            .from('early_invite_requests')
            .select('*', { count: opts.count, head: opts.head ?? false });

    // Status semantics:
    //   - 'all'         → exclude archived (default-view sanity).
    //   - 'archived'    → archived only.
    //   - specific      → that status.
    // Spec calls this out explicitly: "Default view should show
    // unconverted leads where status is not archived."
    if (status === 'all') {
      q = q.neq('status', 'archived');
    } else {
      q = q.eq('status', status);
    }
    if (accountType !== 'all') {
      q = q.eq('account_type', accountType);
    }
    if (conversion === 'unconverted') {
      q = q.is('converted_at', null);
    } else if (conversion === 'converted') {
      q = q.not('converted_at', 'is', null);
    }
    if (hasSearch) {
      // Escape commas / parens that would confuse PostgREST's `.or()`
      // grammar, then build prefix-and-substring matches across the
      // three searchable columns. The trigram index added in 0015
      // makes these `ilike '%…%'` predicates index-eligible.
      const escaped = search.replace(/[(),]/g, ' ').trim();
      if (escaped.length > 0) {
        const pattern = `%${escaped}%`;
        q = q.or(
          [
            `name.ilike.${pattern}`,
            `email.ilike.${pattern}`,
            `email_normalized.ilike.${pattern}`,
            `phone.ilike.${pattern}`,
          ].join(','),
        );
      }
    }
    return q;
  };

  // Resolve the estimate up-front so we can route count strategy
  // before we issue the list query. This adds one tiny RPC hop in
  // the unfiltered case in exchange for never running an exact
  // count on millions of unfiltered rows.
  let estimatedTotal = 0;
  if (estimatedTotalPromise) {
    estimatedTotal = await estimatedTotalPromise;
    useEstimate = estimatedTotal > EXACT_COUNT_THRESHOLD;
  }

  // The actual data fetch — `count: 'exact'` unless we're skipping
  // the exact count because the planner estimate has already
  // answered the question.
  const query = buildBaseQuery({ count: useEstimate ? null : 'exact' });

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  // Apply ORDER BY. All sorts include `id` as a stable tiebreaker
  // so two rows sharing a `created_at` ms never swap across pages —
  // matters more for the eventual keyset migration than for the
  // current offset paginator, but it costs nothing now.
  let ordered;
  switch (sort) {
    case 'oldest':
      ordered = query
        .order('created_at', { ascending: true })
        .order('id', { ascending: true });
      break;
    case 'updated':
      ordered = query
        .order('updated_at', { ascending: false })
        .order('id', { ascending: false });
      break;
    case 'newest':
    default:
      ordered = query
        .order('created_at', { ascending: false })
        .order('id', { ascending: false });
      break;
  }

  const { data, error, count } = await ordered.range(from, to);

  let rows = (data ?? []) as unknown as InviteRequestRow[];
  let exactCount = useEstimate ? null : (count ?? 0);

  if (error) {
    // PGRST103 = the requested offset lies beyond the end of the
    // result set — a stale `?page=` deep link (rows were deleted, a
    // filter narrowed the view, or the URL was hand-edited). Render
    // an empty page against the true total instead of crashing the
    // route; the footer then points the admin back to a real page.
    if (error.code !== 'PGRST103') {
      throw new Error(`[invite-list] query failed: ${error.message}`);
    }
    rows = [];
    if (!useEstimate) {
      const { count: recoveredCount, error: countError } =
        await buildBaseQuery({ count: 'exact', head: true });
      if (countError) {
        throw new Error(
          `[invite-list] overshoot count failed: ${countError.message}`,
        );
      }
      exactCount = recoveredCount ?? 0;
    }
  }

  // Reconcile total: prefer exact when we have it; otherwise let
  // the estimate be corrected by what this page actually returned
  // (see `resolveInviteListTotal` for the short-page/overshoot
  // rules that keep a stale estimate from inflating pageCount).
  const total = resolveInviteListTotal({
    useEstimate,
    estimatedTotal,
    exactCount,
    page,
    pageSize,
    rowsOnPage: rows.length,
  });

  const pageCount =
    total.value > 0 ? Math.max(1, Math.ceil(total.value / pageSize)) : 1;

  return {
    rows,
    total,
    page,
    pageSize,
    pageCount,
    sort,
    appliedFilters: {
      status,
      accountType,
      conversion,
      search,
      sort,
    },
  };
}

/* -------------------- Summary + estimate -------------------- */

type SummaryRpcRow = {
  total: number | string;
  unconverted: number | string;
  status_new: number | string;
  status_reviewed: number | string;
  status_invited: number | string;
  status_converted: number | string;
  status_archived: number | string;
  type_collector: number | string;
  type_creator: number | string;
  type_curator: number | string;
  type_venue: number | string;
};

const toCount = (v: unknown): number => {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = Number.parseInt(v, 10);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
};

/**
 * Aggregate counts for the page header pills.
 *
 * Wraps the `admin_get_invite_list_summary()` RPC added in 0015,
 * which collapses the previous 11x COUNT(*) round-trip into a
 * single FILTER-aggregate query (one table scan, all counts
 * computed in flight).
 *
 * **Fallback**: if the RPC is unavailable (e.g. migration 0015 has
 * not been applied yet to a dev branch's database, or PostgREST's
 * schema cache hasn't refreshed), we fall back to the previous
 * N+1 implementation. Slower, but the surface keeps working
 * during the migration window. The fallback can be safely removed
 * once 0015 ships to all environments.
 */
export async function getInviteListSummary(): Promise<InviteListSummary> {
  const supabase = getSupabaseServiceRole();

  // `rpc()` is typed against the generated Database type. Until the
  // 0015 migration has been reflected in those generated types, the
  // function signature is `never` here; the explicit `unknown` cast
  // lets us call the RPC ahead of regen and narrow safely below.
  const { data, error } = (await (
    supabase.rpc as unknown as (
      fn: string,
    ) => Promise<{ data: unknown; error: unknown }>
  )('admin_get_invite_list_summary'));

  if (!error && Array.isArray(data) && data.length > 0) {
    const row = data[0] as SummaryRpcRow;
    return {
      total: toCount(row.total),
      unconverted: toCount(row.unconverted),
      byStatus: {
        new: toCount(row.status_new),
        reviewed: toCount(row.status_reviewed),
        invited: toCount(row.status_invited),
        converted: toCount(row.status_converted),
        archived: toCount(row.status_archived),
      },
      byAccountType: {
        collector: toCount(row.type_collector),
        creator: toCount(row.type_creator),
        curator: toCount(row.type_curator),
        venue: toCount(row.type_venue),
      },
    };
  }

  // RPC unavailable — fall back to the legacy N+1 fan-out so the
  // page does not break while the migration is rolling out.
  return getInviteListSummaryLegacy();
}

/**
 * Constant-time planner row estimate from `pg_class.reltuples`,
 * via the RPC added in migration 0015.
 *
 * **Fallback**: if the RPC is unavailable, returns 0 so the
 * caller falls through to the exact-count path. That's not
 * wrong — it just means we lose the estimate optimization until
 * the migration applies.
 */
export async function getInviteListEstimatedTotal(): Promise<number> {
  const supabase = getSupabaseServiceRole();

  // Same untyped-rpc cast as `getInviteListSummary` — see the
  // doc-comment there for rationale.
  const { data, error } = (await (
    supabase.rpc as unknown as (
      fn: string,
    ) => Promise<{ data: unknown; error: unknown }>
  )('admin_get_invite_list_estimated_total'));

  if (error) return 0;
  return toCount(data);
}

/* -------------------- Legacy summary fallback -------------------- */

/**
 * Legacy N+1 fan-out summary kept as a fallback for the pre-0015
 * migration window. Fires 11 small COUNT(*) queries in parallel
 * (`Promise.all`), which is markedly slower than the FILTER-aggregate
 * RPC at scale but still works at hundreds of rows. Remove once 0015
 * is applied to all environments.
 */
async function getInviteListSummaryLegacy(): Promise<InviteListSummary> {
  const supabase = getSupabaseServiceRole();

  const totalP = supabase
    .from('early_invite_requests')
    .select('id', { count: 'exact', head: true });

  const statusPromises = INVITE_STATUSES.map((s) =>
    supabase
      .from('early_invite_requests')
      .select('id', { count: 'exact', head: true })
      .eq('status', s),
  );

  const accountTypePromises = ACCOUNT_TYPES.map((t) =>
    supabase
      .from('early_invite_requests')
      .select('id', { count: 'exact', head: true })
      .eq('account_type', t),
  );

  const unconvertedP = supabase
    .from('early_invite_requests')
    .select('id', { count: 'exact', head: true })
    .is('converted_at', null);

  const [totalRes, unconvertedRes, statusResults, accountTypeResults] =
    await Promise.all([
      totalP,
      unconvertedP,
      Promise.all(statusPromises),
      Promise.all(accountTypePromises),
    ]);

  if (totalRes.error) {
    throw new Error(`[invite-list] summary failed: ${totalRes.error.message}`);
  }

  const byStatus: Record<InviteStatus, number> = {
    new: 0,
    reviewed: 0,
    invited: 0,
    converted: 0,
    archived: 0,
  };
  INVITE_STATUSES.forEach((s, i) => {
    byStatus[s] = statusResults[i]?.count ?? 0;
  });

  const byAccountType: Record<AccountType, number> = {
    collector: 0,
    creator: 0,
    curator: 0,
    venue: 0,
  };
  ACCOUNT_TYPES.forEach((t, i) => {
    byAccountType[t] = accountTypeResults[i]?.count ?? 0;
  });

  return {
    total: totalRes.count ?? 0,
    byStatus,
    byAccountType,
    unconverted: unconvertedRes.count ?? 0,
  };
}
