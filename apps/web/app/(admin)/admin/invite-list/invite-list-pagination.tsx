'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/cn';
// Pulled from `invite-list-shared` instead of `invite-queries` so
// this client component never imports the server-only query module.
// See `invite-list-shared.ts` for the rationale.
import {
  INVITE_PAGE_SIZE_OPTIONS,
  type InviteListTotal,
} from '@/lib/admin/invite-list-shared';
import { useInviteListNavigation } from './invite-list-pending';

interface InvitePaginationProps {
  page: number;
  pageCount: number;
  pageSize: number;
  total: InviteListTotal;
  /** Total number of rows actually returned in the current page. */
  rowsOnPage: number;
}

/**
 * Pagination controls for `/admin/invite-list`.
 *
 * # Why this is a client component
 *
 * The previous version of this control rendered server-side `<Link>`
 * pairs whose `href` was built from `searchParams` passed in by the
 * server component. That had two problems:
 *
 *   1. **The broken Next button.** The list page is `dynamic =
 *      'force-dynamic'` so each `?page=N` navigation re-renders the
 *      tree from scratch — but `<Link>` prefetch + Next.js's full-
 *      route cache could still resolve to the previous page when
 *      the search params raced with the toolbar's debounced
 *      `router.replace`. The fix is explicit `router.push()`
 *      inside `startTransition` from a client component, which
 *      forces a hard navigation and replaces the page tree.
 *
 *   2. **State stitching.** The server-only control had no awareness
 *      of params written by the toolbar after the initial render
 *      (the toolbar uses `router.replace`, the pagination read its
 *      `params` from the server-rendered prop). Reading from
 *      `useSearchParams()` lets the pagination always reflect the
 *      live URL.
 *
 * # Anatomy
 *
 *   - **Prev / Next** — push `?page=N±1` (preserves all other params).
 *   - **Page size selector** — writes `?pageSize=` and resets `?page=1`.
 *   - **Jump-to-page** — small numeric input with a Go button;
 *     clamps to `[1, pageCount]`; submits on Enter.
 *   - **Counter line** — "Showing N–M of {≈}T". Surfaces the `≈`
 *     prefix when the server returned an estimated total.
 */
export function InvitePagination({
  page,
  pageCount,
  pageSize,
  total,
  rowsOnPage,
}: InvitePaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Shared with the toolbar via context so the table can shimmer
  // while ANY invite-list navigation is in flight.
  const { startNavigation } = useInviteListNavigation();

  const goTo = useCallback(
    (nextPage: number, opts?: { pageSize?: number }) => {
      const clamped = Math.max(1, Math.min(nextPage, pageCount));
      const next = new URLSearchParams(searchParams);

      // Page param: keep the URL clean — drop `?page=1` and only
      // set it for pages beyond the first.
      if (clamped > 1) {
        next.set('page', String(clamped));
      } else {
        next.delete('page');
      }

      // Page size param: same posture. Drop when the user picks
      // the default; set otherwise.
      if (opts?.pageSize !== undefined) {
        if (opts.pageSize === INVITE_PAGE_SIZE_OPTIONS[0]) {
          next.delete('pageSize');
        } else {
          next.set('pageSize', String(opts.pageSize));
        }
      }

      const qs = next.toString();
      const href = qs ? `?${qs}` : '/admin/invite-list';
      startNavigation(() => {
        router.push(href, { scroll: false });
      });
    },
    [router, searchParams, pageCount, startNavigation],
  );

  const handlePageSizeChange = useCallback(
    (nextSize: number) => {
      // Always reset to page 1 on size change — otherwise admins
      // bumping size from 25→100 on page 12 end up on a page that
      // may not even exist for the new size.
      goTo(1, { pageSize: nextSize });
    },
    [goTo],
  );

  const prevDisabled = page <= 1;
  // A short page is the authoritative end-of-list signal — it wins
  // over `pageCount` when the server total came from an estimate,
  // so Next can never walk past the real end of the result set.
  const nextDisabled = page >= pageCount || rowsOnPage < pageSize;

  // Visible range: "Showing N–M of T". Math respects the actual
  // returned row count so the "Showing 50–73" line never lies on
  // a short last page — and collapses to 0–0 when the page is
  // empty (e.g. a stale ?page= deep link past the end).
  const hasRows = total.value > 0 && rowsOnPage > 0;
  const rangeFrom = hasRows ? (page - 1) * pageSize + 1 : 0;
  const rangeTo = hasRows ? (page - 1) * pageSize + rowsOnPage : 0;
  const formattedTotal = `${total.isEstimate ? '≈' : ''}${total.value.toLocaleString()}`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-card/30 px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p
          className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground"
          aria-live="polite"
        >
          Showing {rangeFrom.toLocaleString()}–{rangeTo.toLocaleString()} of{' '}
          {formattedTotal}
        </p>
        <PageSizeSelect value={pageSize} onChange={handlePageSizeChange} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <JumpToPage
          page={page}
          pageCount={pageCount}
          onJump={(p) => goTo(p)}
        />

        <div
          className="flex items-center gap-2"
          role="group"
          aria-label="Pagination"
        >
          <button
            type="button"
            onClick={() => goTo(page - 1)}
            disabled={prevDisabled}
            aria-label="Previous page"
            className={pagerBtnClass(prevDisabled ? 'disabled' : 'link')}
          >
            <ChevronLeft size={14} strokeWidth={2} aria-hidden />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={() => goTo(page + 1)}
            disabled={nextDisabled}
            aria-label="Next page"
            className={pagerBtnClass(nextDisabled ? 'disabled' : 'link')}
          >
            <span>Next</span>
            <ChevronRight size={14} strokeWidth={2} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------- Subcomponents -------------------- */

function PageSizeSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2">
      <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        Per page
      </span>
      <select
        value={value}
        onChange={(e) => onChange(Number.parseInt(e.target.value, 10))}
        className={cn(
          'h-8 rounded-md border bg-background-elev px-2 font-mono text-[0.75rem] tabular-nums text-foreground',
          'border-border dark:border-border-clay/50',
          'transition-[border-color,box-shadow] duration-200',
          'hover:border-border-strong dark:hover:border-border-clay/75',
          'focus-visible:border-ember/55 focus-visible:outline-none focus-visible:[box-shadow:0_0_0_3px_hsl(var(--ember)/0.14)]',
        )}
        aria-label="Rows per page"
      >
        {INVITE_PAGE_SIZE_OPTIONS.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </label>
  );
}

function JumpToPage({
  page,
  pageCount,
  onJump,
}: {
  page: number;
  pageCount: number;
  onJump: (page: number) => void;
}) {
  // Local input state so the user can type without each keystroke
  // navigating. Resets to the current `page` whenever the upstream
  // page changes — pressing Prev/Next should sync the field.
  const [value, setValue] = useState<string>(String(page));
  useEffect(() => {
    setValue(String(page));
  }, [page]);

  const commit = useCallback(() => {
    const n = Number.parseInt(value, 10);
    if (!Number.isFinite(n) || n < 1) {
      setValue(String(page));
      return;
    }
    const clamped = Math.max(1, Math.min(n, pageCount));
    if (clamped !== page) {
      onJump(clamped);
    } else {
      // Resync the input to the canonical value so typing "999"
      // and pressing Go doesn't leave the field stuck at "999".
      setValue(String(clamped));
    }
  }, [value, page, pageCount, onJump]);

  if (pageCount <= 1) return null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        commit();
      }}
      className="inline-flex items-center gap-1.5"
    >
      <label className="inline-flex items-center gap-1.5">
        <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
          Page
        </span>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={pageCount}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={commit}
          aria-label="Jump to page"
          className={cn(
            'h-8 w-14 rounded-md border bg-background-elev px-2 text-center font-mono text-[0.75rem] tabular-nums text-foreground',
            'border-border dark:border-border-clay/50',
            '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
            'transition-[border-color,box-shadow] duration-200',
            'hover:border-border-strong dark:hover:border-border-clay/75',
            'focus-visible:border-ember/55 focus-visible:outline-none focus-visible:[box-shadow:0_0_0_3px_hsl(var(--ember)/0.14)]',
          )}
        />
        <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
          of {pageCount.toLocaleString()}
        </span>
      </label>
      <button
        type="submit"
        aria-label="Go to page"
        className={cn(
          'inline-flex h-8 items-center rounded-md border px-2 font-mono text-[0.625rem] uppercase tracking-[0.18em] transition-colors',
          'border-border text-foreground hover:bg-card dark:border-border-clay/50',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        )}
      >
        Go
      </button>
    </form>
  );
}

function pagerBtnClass(kind: 'link' | 'disabled') {
  return cn(
    'inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm transition-colors',
    'border-border dark:border-border-clay/50',
    kind === 'link'
      ? 'text-foreground hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'
      : 'cursor-not-allowed text-muted-foreground/50',
  );
}
