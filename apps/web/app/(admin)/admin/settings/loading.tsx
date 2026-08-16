import {
  Skeleton,
  SkeletonButton,
  SkeletonInput,
} from '@/components/ui/skeleton';

/**
 * Loading UI for `/admin/settings`. Mirrors the header + the two
 * stacked form cards (profile + password) from
 * `settings-forms.tsx`.
 */
export default function SettingsLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading account settings"
      className="space-y-10"
    >
      <header>
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-3 h-10 w-[18rem] max-w-full" />
        <div className="mt-3 max-w-prose space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
      </header>

      <SettingsCardSkeleton fields={4} />
      <SettingsCardSkeleton fields={2} />
    </div>
  );
}

function SettingsCardSkeleton({ fields }: { fields: number }) {
  return (
    <div
      aria-hidden
      className="space-y-6 rounded-xl border border-border bg-background-elev p-6"
    >
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-44" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-2.5 w-20" />
            <SkeletonInput />
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <SkeletonButton width="w-28" />
      </div>
    </div>
  );
}
