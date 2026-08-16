import {
  Skeleton,
  SkeletonButton,
  SkeletonInput,
  SkeletonStatPill,
} from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';

/**
 * Loading state for `/admin/invite-list`.
 *
 * Mirrors the real page geometry (header → count pills →
 * search/filters → table → pagination) so that on data resolve the
 * page does not jump. Column widths and the `hideBelow` responsive
 * pattern match `page.tsx` exactly.
 *
 * Wrapped with `aria-busy` + `role="status"` so screen readers
 * announce one polite "loading invite list" rather than enumerating
 * every bone — every other element under here is `aria-hidden`.
 */
export function InviteListSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading invite list"
      className="space-y-8"
    >
      <header>
        {/* eyebrow ("Invite list") */}
        <Skeleton className="h-3 w-24" />
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          {/* H1 ("Early access requests") */}
          <Skeleton className="h-10 w-[22rem] max-w-full" rounded="md" />
          {/* "X total · X unconverted" mono caption */}
          <Skeleton className="h-3 w-44" />
        </div>
        {/* description paragraph */}
        <div className="mt-3 max-w-prose space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-3/4" />
        </div>
      </header>

      {/* Status pill row — 5 quick-triage counts. */}
      <div className="flex flex-wrap items-center gap-2">
        <SkeletonStatPill className="w-24" />
        <SkeletonStatPill className="w-28" />
        <SkeletonStatPill className="w-24" />
        <SkeletonStatPill className="w-28" />
        <SkeletonStatPill className="w-24" />
      </div>

      {/* Toolbar — search row + pill filter groups + sort. */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <SkeletonInput className="flex-1" />
          <SkeletonButton width="w-28" />
        </div>
        {/*
          Each filter group is a small label + a horizontal strip of
          chips. We render three groups (Status / Account type /
          Conversion) and the Sort dropdown — first paint geometry
          matches the resolved toolbar so the layout does not jump.
        */}
        <ChipFilterGroupSkeleton chipCount={6} />
        <ChipFilterGroupSkeleton chipCount={5} />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <ChipFilterGroupSkeleton chipCount={3} />
          <SortControlSkeleton />
        </div>
      </div>

      {/* Table shell — same responsive column visibility as the
          real table so the skeleton hides/shows the same columns
          at md/lg/xl breakpoints. */}
      <div className="overflow-hidden rounded-lg border border-border bg-background-elev">
        <InviteListTableSkeleton />

        {/*
          Pagination footer — geometry mirrors `InvitePagination`:
          "Showing N–M of T" caption + page-size selector on the left,
          jump-to-page + Prev/Next on the right. Wrapping accounts for
          narrow viewports the same way the live component does.
        */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-card/30 px-4 py-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Skeleton className="h-3 w-40" />
            <div className="inline-flex items-center gap-2">
              <Skeleton className="h-2.5 w-16" />
              <Skeleton className="h-8 w-16" rounded="md" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5">
              <Skeleton className="h-2.5 w-10" />
              <Skeleton className="h-8 w-14" rounded="md" />
              <Skeleton className="h-2.5 w-12" />
              <Skeleton className="h-8 w-10" rounded="md" />
            </div>
            <SkeletonButton width="w-20" height="h-9" />
            <SkeletonButton width="w-20" height="h-9" />
          </div>
        </div>
      </div>

      {/* footer caption ("Default page size is 25…") */}
      <Skeleton className="h-3 w-72 max-w-full" />
    </div>
  );
}

/**
 * Table-only skeleton — the scrollable header + shimmer rows without
 * the page chrome. Used in two places:
 *
 *   1. Inside {@link InviteListSkeleton} for the route-level
 *      `loading.tsx` first paint.
 *   2. As the in-place pending state while a pagination / filter
 *      transition is fetching the next server render (see
 *      `invite-list-pending.tsx`) — `rows` should then match the
 *      outgoing page's row count so the footer doesn't jump.
 */
export function InviteListTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="min-w-0 overflow-x-auto">
      <table
        aria-hidden
        className="min-w-full divide-y divide-border/60 text-sm"
      >
        <thead>
          <tr className="bg-card/40 text-left">
            <ThSkeleton width="w-16" />
            <ThSkeleton width="w-16" />
            <ThSkeleton width="w-14" hideBelow="lg" />
            <ThSkeleton width="w-12" />
            <ThSkeleton width="w-14" />
            <ThSkeleton width="w-10" hideBelow="xl" />
            <ThSkeleton width="w-16" hideBelow="md" />
            <ThSkeleton width="w-20" hideBelow="xl" />
            <ThSkeleton width="w-16" align="right" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i}>
              <TdSkeleton>
                {/* Name */}
                <Skeleton className="h-4 w-32" />
              </TdSkeleton>
              <TdSkeleton>
                {/* Email */}
                <Skeleton className="h-3.5 w-44" />
              </TdSkeleton>
              <TdSkeleton hideBelow="lg">
                {/* Phone */}
                <Skeleton className="h-3.5 w-28" />
              </TdSkeleton>
              <TdSkeleton>
                {/* Type chip */}
                <Skeleton className="h-5 w-20" rounded="full" />
              </TdSkeleton>
              <TdSkeleton>
                {/* Status chip */}
                <Skeleton className="h-5 w-16" rounded="full" />
              </TdSkeleton>
              <TdSkeleton hideBelow="xl">
                {/* SMS chip */}
                <Skeleton className="h-5 w-10" rounded="full" />
              </TdSkeleton>
              <TdSkeleton hideBelow="md">
                {/* Created */}
                <Skeleton className="h-3.5 w-24" />
              </TdSkeleton>
              <TdSkeleton hideBelow="xl">
                {/* Converted */}
                <Skeleton className="h-3.5 w-20" />
              </TdSkeleton>
              <TdSkeleton align="right">
                {/* Action button */}
                <Skeleton className="ml-auto h-8 w-8" rounded="md" />
              </TdSkeleton>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* -------------------- Internal table-cell skeletons -------------------- */

/** Tailwind needs literal class strings (not interpolated) for JIT. */
const HIDE_BELOW_CLASS: Record<'md' | 'lg' | 'xl', string> = {
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
  xl: 'hidden xl:table-cell',
};

function ThSkeleton({
  width,
  align,
  hideBelow,
}: {
  width: string;
  align?: 'left' | 'right';
  hideBelow?: 'md' | 'lg' | 'xl';
}) {
  return (
    <th
      scope="col"
      className={cn(
        'px-3 py-3 sm:px-4',
        align === 'right' ? 'text-right' : 'text-left',
        hideBelow ? HIDE_BELOW_CLASS[hideBelow] : null,
      )}
    >
      <Skeleton
        className={cn('h-3', width, align === 'right' ? 'ml-auto' : null)}
      />
    </th>
  );
}

function TdSkeleton({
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

/**
 * A horizontal row of pill-chip placeholders matching one filter
 * group in `InviteListToolbar`. `chipCount` should match the live
 * option count (6 statuses, 5 account types, 3 conversion states).
 *
 * Widths vary by index so the row reads as labeled chips rather than
 * a row of identical bones — closer to the rendered geometry.
 */
function ChipFilterGroupSkeleton({ chipCount }: { chipCount: number }) {
  const widths = ['w-12', 'w-14', 'w-20', 'w-16', 'w-24', 'w-20'];
  return (
    <div className="space-y-1.5">
      <Skeleton className="h-2.5 w-20" />
      <div className="flex flex-wrap items-center gap-1.5">
        {Array.from({ length: chipCount }).map((_, i) => (
          <Skeleton
            key={i}
            className={cn('h-7', widths[i % widths.length])}
            rounded="full"
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Inline "Sort: [▾]" placeholder. Lives in the same row as the
 * Conversion chip group in the live toolbar.
 */
function SortControlSkeleton() {
  return (
    <div className="inline-flex items-center gap-2">
      <Skeleton className="h-2.5 w-10" />
      <Skeleton className="h-9 w-40" rounded="md" />
    </div>
  );
}
