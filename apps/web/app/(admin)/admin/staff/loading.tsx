import {
  Skeleton,
  SkeletonButton,
  SkeletonCircle,
} from '@/components/ui/skeleton';

/**
 * Loading UI for `/admin/staff`. Mirrors the header + roster
 * list pattern from `staff-page-client.tsx` — name + role + a
 * trailing action well per row.
 */
export default function StaffLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading staff roster"
      className="space-y-8"
    >
      <header className="flex flex-col gap-3">
        <Skeleton className="h-3 w-16" />
        {/* "Admin staff" H1 */}
        <Skeleton className="h-10 w-[18rem] max-w-full" />
        <div className="max-w-prose space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-3/4" />
        </div>
      </header>

      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-24" />
        <SkeletonButton width="w-32" />
      </div>

      <ul
        aria-hidden
        className="divide-y divide-border/40 overflow-hidden rounded-lg border border-border bg-background-elev"
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <li key={i} className="flex items-center gap-4 px-4 py-4">
            <SkeletonCircle size="h-10 w-10" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
            <Skeleton className="hidden h-5 w-20 sm:block" rounded="full" />
            <Skeleton className="h-8 w-8" rounded="md" />
          </li>
        ))}
      </ul>
    </div>
  );
}
