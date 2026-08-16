import { Skeleton, SkeletonBlock } from '@/components/ui/skeleton';

/**
 * Loading UI for `/admin` (overview). Mirrors the welcome
 * header + 3-stat grid in `page.tsx`. The admin shell stays
 * mounted via the `(admin)` route group.
 */
export default function AdminOverviewLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading admin overview"
      className="space-y-12"
    >
      <header>
        <Skeleton className="h-3 w-28" />
        {/* "Welcome back, X." H1 */}
        <Skeleton className="mt-3 h-10 w-[24rem] max-w-full" />
        {/* Title caption */}
        <Skeleton className="mt-2 h-3 w-32" />
        <div className="mt-3 max-w-prose space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
      </header>

      <section
        aria-hidden
        className="grid gap-4 sm:grid-cols-3"
      >
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </section>

      <Skeleton className="h-3 w-72 max-w-full" />
    </div>
  );
}

function StatCardSkeleton() {
  return (
    <div
      aria-hidden
      className="rounded-xl border border-border bg-background-elev p-6"
    >
      <Skeleton className="h-3 w-32" />
      <SkeletonBlock height="h-12" className="mt-4 w-20" />
    </div>
  );
}
