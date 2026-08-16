import type { Metadata } from 'next';

import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { requireAdmin } from '@/lib/auth/dashboard';
import {
  DEFAULT_INVITE_PAGE_SIZE,
  getInviteListSummary,
  listInviteRequests,
  parseAccountTypeFilter,
  parseConversionFilter,
  parsePage,
  parsePageSize,
  parseSortFilter,
  parseStatusFilter,
} from '@/lib/admin/invite-queries';
import { cn } from '@/lib/cn';

import { InvitePagination } from './invite-list-pagination';
import {
  InviteListPendingProvider,
  InviteListTablePending,
} from './invite-list-pending';
import { InviteListRow } from './invite-list-row';
import { InviteListTableSkeleton } from './invite-list-skeleton';
import { InviteListToolbar } from './invite-list-toolbar';

export const metadata: Metadata = {
  title: 'Invite list — Artistrí admin',
};

export const dynamic = 'force-dynamic';

interface InviteListPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * `/admin/invite-list` — operational view of all
 * `early_invite_requests` rows.
 *
 * # Page architecture
 *
 *   ┌──────────────────────────────────────────────────────────┐
 *   │  EYEBROW    H1                       (count pills row)   │
 *   │  Subhead                                                 │
 *   ├──────────────────────────────────────────────────────────┤
 *   │  [ search input ]                                        │
 *   │  Status: (chip chip chip …)                              │
 *   │  Account type: (chip chip …)                             │
 *   │  Conversion: (chip chip …)                  Sort: [▾]    │
 *   │  Active: [Status: New ×] [Type: Creator ×]   Clear all   │
 *   ├──────────────────────────────────────────────────────────┤
 *   │  Name | Email | Phone | Type | Status | SMS | Created |  │
 *   │  ...rows...                                  Converted | │
 *   │                                              Actions     │
 *   ├──────────────────────────────────────────────────────────┤
 *   │  Showing N–M of {≈}T · [Per page ▾]                      │
 *   │                            Page [N] of T  Go  [Prev][Next]│
 *   └──────────────────────────────────────────────────────────┘
 *
 * # State model
 *
 * URL search params drive everything:
 *
 *   ?search=…                free-text search (name/email/phone)
 *   ?status=new              status filter (default: all)
 *   ?accountType=creator     account-type filter (default: all)
 *   ?conversion=unconverted  conversion filter (default: unconverted)
 *   ?sort=newest             sort key (default: newest)
 *   ?pageSize=50             rows per page (default: 25)
 *   ?page=2                  1-indexed page number (default: 1)
 *
 * The toolbar writes to the URL via `router.replace`, this server
 * component re-runs on each navigation, and React caches mean the
 * shell stays mounted. The toolbar passes `initial.*` strings so
 * the controls' rendered values match the server-resolved query.
 *
 * Pagination footer lives in the client component
 * `./invite-list-pagination.tsx` — it uses `router.push()` so the
 * Prev/Next/jump-to-page transitions are deterministic and own the
 * page-size selector in the same place.
 */
export default async function AdminInviteListPage({
  searchParams,
}: InviteListPageProps) {
  await requireAdmin('/admin/invite-list');

  const params = await searchParams;
  const search = typeof params.search === 'string' ? params.search : '';
  const status = parseStatusFilter(params.status);
  const accountType = parseAccountTypeFilter(params.accountType);
  const conversion = parseConversionFilter(params.conversion);
  const sort = parseSortFilter(params.sort);
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const [list, summary] = await Promise.all([
    listInviteRequests({
      search,
      status,
      accountType,
      conversion,
      sort,
      page,
      pageSize,
    }),
    getInviteListSummary(),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <SectionEyebrow>Invite list</SectionEyebrow>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-sans text-4xl font-semibold leading-tight tracking-tight text-foreground">
            Early access requests
          </h1>
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
            {/*
              Caption uses the summary RPC result (exact, FILTER-aggregate
              query). When the list view itself fell back to the planner
              estimate (no filters + large table) the pagination footer
              renders the "≈" prefix; this header stays exact because the
              summary query is cheap regardless of row count.
            */}
            {summary.total.toLocaleString()} total · {summary.unconverted.toLocaleString()} unconverted
          </p>
        </div>
        <p className="mt-3 max-w-prose text-foreground-soft">
          Search, filter, triage, and mark invites as the early-access program
          opens. Default view shows unconverted leads that aren&apos;t archived.
        </p>
      </header>

      {/* Status pill row — quick visual triage */}
      <div className="flex flex-wrap items-center gap-2">
        <CountPill label="New" value={summary.byStatus.new} accent="ember" />
        <CountPill label="Reviewed" value={summary.byStatus.reviewed} />
        <CountPill label="Invited" value={summary.byStatus.invited} accent="violet" />
        <CountPill
          label="Converted"
          value={summary.byStatus.converted}
          accent="mint"
        />
        <CountPill label="Archived" value={summary.byStatus.archived} />
      </div>

      {/*
        The provider hoists ONE React transition over the toolbar,
        table, and pagination footer. Toolbar + pagination start
        their URL navigations inside it; `InviteListTablePending`
        below swaps the stale table for the skeleton shimmer while
        the next server render is in flight. Route-level
        `loading.tsx` can't cover this — same-segment searchParams
        navigations never remount it.
      */}
      <InviteListPendingProvider>
      <InviteListToolbar
        initial={{
          search,
          status,
          accountType,
          conversion,
          sort,
        }}
      />

      {/*
        Table — progressive column visibility.

        Priority tiers (highest to lowest):
          1. Always: Name, Email, Type, Status, Actions
          2. md+ (≥768): + Created
          3. lg+ (≥1024, when sidebar appears): + Phone
          4. xl+ (≥1280): + SMS, Converted

        Anything hidden in the row is still reachable via the row's
        `…` action menu (Copy phone) or the row data itself (admins
        can widen the window or jump to a per-row detail later).

        # Sticky Actions column
        The Actions column is pinned to the right edge of the
        scroll container so the `…` trigger stays reachable even
        when the table overflows horizontally. Without this, at
        narrow widths the actions cell would scroll off-viewport
        and admins couldn't even discover that per-row actions
        exist. Implementation lives on the header `<Th sticky>`
        and the action `<td>` rendered by `<InviteListRow>`.

        `min-w-0` on the scroll wrapper is paired with the
        `minmax(0, 1fr)` admin grid track so `overflow-x-auto`
        actually clips instead of forcing the column to the
        table's natural width.
      */}
      <div className="overflow-hidden rounded-lg border border-border bg-background-elev">
        {/*
          While a pagination/filter navigation is pending, the stale
          table swaps for the shimmer (row count mirrors the outgoing
          page so the footer doesn't jump). The footer itself stays
          mounted and interactive below.
        */}
        <InviteListTablePending
          skeleton={<InviteListTableSkeleton rows={Math.max(list.rows.length, 3)} />}
        >
        <div className="min-w-0 overflow-x-auto">
          <table className="min-w-full divide-y divide-border/60 text-sm">
            <thead>
              <tr className="bg-card/40 text-left">
                <Th>Name</Th>
                <Th>Email</Th>
                <Th hideBelow="lg">Phone</Th>
                <Th>Type</Th>
                <Th>Status</Th>
                <Th hideBelow="xl">SMS</Th>
                <Th hideBelow="md">Created</Th>
                <Th hideBelow="xl">Converted</Th>
                <Th align="right" sticky="right">Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {list.rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-16 text-center">
                    <EmptyState
                      hasFilters={Boolean(
                        search ||
                          status !== 'all' ||
                          accountType !== 'all' ||
                          conversion !== 'unconverted',
                      )}
                    />
                  </td>
                </tr>
              ) : (
                list.rows.map((row) => (
                  <InviteListRow
                    key={row.id}
                    id={row.id}
                    email={row.email}
                    phone={row.phone}
                    status={row.status}
                    source={
                      typeof row.source === 'string' ? row.source : null
                    }
                    inviteCode={row.invite_code ?? null}
                    inviteCodeRevokedAt={row.invite_code_revoked_at ?? null}
                  >
                    <Td>
                      <span className="font-medium text-foreground">{row.name}</span>
                    </Td>
                    <Td>
                      <span className="text-foreground-soft">{row.email}</span>
                    </Td>
                    <Td hideBelow="lg">
                      <span className="text-foreground-soft">
                        {row.phone ?? '—'}
                      </span>
                    </Td>
                    <Td>
                      <AccountTypeChip accountType={row.account_type} />
                    </Td>
                    <Td>
                      <StatusChip status={row.status} />
                    </Td>
                    <Td hideBelow="xl">
                      <ConsentBadge granted={row.consent_sms} />
                    </Td>
                    <Td hideBelow="md">
                      <RelativeDate iso={row.created_at} />
                    </Td>
                    <Td hideBelow="xl">
                      {row.converted_at ? (
                        <RelativeDate iso={row.converted_at} />
                      ) : (
                        <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                          —
                        </span>
                      )}
                    </Td>
                  </InviteListRow>
                ))
              )}
            </tbody>
          </table>
        </div>
        </InviteListTablePending>

        {/*
          Pagination footer is a client component (see the doc-comment
          on `InvitePagination`). It owns Prev/Next via
          `router.push()` — replacing the old server `<Link>` pairs —
          plus the page-size selector and the jump-to-page input. It
          reads filter state from `useSearchParams()` so the navigation
          always preserves the toolbar's live URL.
        */}
        {list.total.value > 0 ? (
          <InvitePagination
            page={list.page}
            pageCount={list.pageCount}
            pageSize={list.pageSize}
            total={list.total}
            rowsOnPage={list.rows.length}
          />
        ) : null}
      </div>
      </InviteListPendingProvider>

      <p className="text-xs text-muted-foreground">
        Default page size is {DEFAULT_INVITE_PAGE_SIZE} (also 50 / 100).
        Search runs against a trigram index on name, email, and phone, so
        substring matches stay fast even as the list grows.
      </p>
    </div>
  );
}

/* -------------------- Subcomponents (server) -------------------- */

/** Tailwind needs literal class strings (not interpolated) for JIT. */
const HIDE_BELOW_CLASS: Record<'md' | 'lg' | 'xl', string> = {
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
  xl: 'hidden xl:table-cell',
};

function Th({
  children,
  align,
  hideBelow,
  sticky,
}: {
  children: React.ReactNode;
  align?: 'left' | 'right';
  hideBelow?: 'md' | 'lg' | 'xl';
  /**
   * Pins this column to the right edge of the scroll container.
   * Used for the trailing Actions column so the `…` trigger stays
   * reachable when the table overflows horizontally — without this
   * the actions cell slides off-viewport and admins can't even
   * discover that per-row actions exist.
   *
   * `bg-card` is the matching opaque background: in dark mode it's
   * byte-identical to `--background-elev`, and in light mode the
   * 1% lightness delta is imperceptible. Either way it shields
   * scrolling content cleanly without bleed-through.
   */
  sticky?: 'right';
}) {
  return (
    <th
      scope="col"
      className={cn(
        'px-3 py-3 font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground sm:px-4',
        align === 'right' ? 'text-right' : 'text-left',
        hideBelow ? HIDE_BELOW_CLASS[hideBelow] : null,
        sticky === 'right' &&
          'sticky right-0 z-[1] border-l border-border/60 bg-card',
      )}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  align,
  hideBelow,
}: {
  children: React.ReactNode;
  align?: 'left' | 'right';
  hideBelow?: 'md' | 'lg' | 'xl';
}) {
  return (
    <td
      className={cn(
        'whitespace-nowrap px-3 py-3 align-middle sm:px-4',
        align === 'right' ? 'text-right' : 'text-left',
        hideBelow ? HIDE_BELOW_CLASS[hideBelow] : null,
      )}
    >
      {children}
    </td>
  );
}

function CountPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: 'ember' | 'violet' | 'mint';
}) {
  const accentClass =
    accent === 'ember'
      ? 'border-ember/40 text-ember'
      : accent === 'violet'
        ? 'border-violet/40 text-violet'
        : accent === 'mint'
          ? 'border-mint/40 text-mint'
          : 'border-border text-muted-foreground';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border bg-background-elev px-3 py-1',
        accentClass,
      )}
    >
      <span className="font-mono text-[0.5625rem] uppercase tracking-[0.18em]">
        {label}
      </span>
      <span className="font-mono text-[0.75rem] tabular-nums text-foreground">
        {value.toLocaleString()}
      </span>
    </span>
  );
}

function AccountTypeChip({ accountType }: { accountType: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    collector: { label: 'Collector', cls: 'border-ember/35 text-ember' },
    creator: { label: 'Creator', cls: 'border-violet/35 text-violet' },
    curator: { label: 'Curator', cls: 'border-mint/40 text-mint' },
    venue: { label: 'Venue', cls: 'border-brand-rose/40 text-brand-rose' },
  };
  const { label, cls } = map[accountType] ?? {
    label: accountType,
    cls: 'border-border text-muted-foreground',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.16em]',
        cls,
      )}
    >
      {label}
    </span>
  );
}

function StatusChip({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: 'border-ember/40 text-ember',
    reviewed: 'border-border text-foreground',
    invited: 'border-violet/40 text-violet',
    converted: 'border-mint/40 text-mint',
    archived: 'border-border text-muted-foreground/70',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border bg-background-elev px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.16em]',
        map[status] ?? 'border-border text-muted-foreground',
      )}
    >
      {status}
    </span>
  );
}

function ConsentBadge({ granted }: { granted: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.16em]',
        granted
          ? 'border-mint/40 text-mint'
          : 'border-border text-muted-foreground/70',
      )}
    >
      {granted ? 'yes' : 'no'}
    </span>
  );
}

function RelativeDate({ iso }: { iso: string }) {
  const date = new Date(iso);
  // Fallback to ISO date for invalid input.
  const isValid = !Number.isNaN(date.getTime());
  if (!isValid) return <span>—</span>;

  // Server-rendered absolute date (UTC). The admin user can hover
  // for the precise timestamp via `title`. We avoid fancy "x days
  // ago" math here so the value stays stable across SSR/CSR
  // hydration without a client-side date library.
  const formatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  return (
    <time
      dateTime={iso}
      title={iso}
      className="font-mono text-[0.75rem] tabular-nums text-foreground-soft"
    >
      {formatter.format(date)}
    </time>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="space-y-3">
      <p className="font-sans text-xl font-semibold tracking-tight text-foreground">
        {hasFilters
          ? 'No invites match these filters.'
          : 'No invite requests yet.'}
      </p>
      <p className="text-sm text-foreground-soft">
        {hasFilters
          ? 'Try clearing one of the filters above to widen the view.'
          : 'New invite list submissions will appear here as they arrive.'}
      </p>
    </div>
  );
}

/*
 * Pagination footer moved to the client component `InvitePagination`
 * in `./invite-list-pagination.tsx`. The earlier server-rendered
 * `<Link>` pairs were the root cause of the "Next does nothing"
 * symptom — explicit `router.push()` inside `startTransition` keeps
 * navigation deterministic and lets the control own page-size +
 * jump-to-page in the same place.
 */
