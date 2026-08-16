import { cn } from '@/lib/cn';

/**
 * Artistrí skeleton primitives — premium shimmer loading states.
 *
 * # Architecture
 *
 *   - `<Skeleton />` is the base primitive. Every other export is a
 *     thin preset over it.
 *   - All animation/colour comes from the `.skeleton-shimmer`
 *     utility in `globals.css`, which reads three CSS tokens:
 *     `--skeleton-base`, `--skeleton-shimmer`, `--skeleton-border`.
 *     Light mode uses warm paper bones with a cream sheen; dark
 *     mode uses warm espresso bones with a clay/brown sheen — never
 *     cold gray.
 *   - Reduced motion freezes the sheen. The static base colour is
 *     still enough signal to read as a placeholder.
 *
 * # Usage
 *
 *   - Compose from these primitives in your loading.tsx files,
 *     never reach for `.skeleton-shimmer` directly.
 *   - Match the *exact* dimensions of the real content the
 *     skeleton is replacing — that's the whole point. A skeleton
 *     that's slightly off-size causes visible jump on data load.
 *   - Wrap your top-level loading wrapper with `aria-busy="true"`
 *     and `role="status"` so screen readers announce one polite
 *     "loading" rather than enumerating every bone.
 *
 * # Why no client component
 *
 * Skeletons are pure CSS. No state, no hydration, no JS. Every
 * primitive here is a server component by default — drop-in safe
 * inside any `loading.tsx`.
 */

/* -------------------------------------------------------------------------- */
/* Base                                                                       */
/* -------------------------------------------------------------------------- */

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Border-radius preset. `md` matches the canonical UI radius. */
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

const ROUNDED_CLASS: Record<NonNullable<SkeletonProps['rounded']>, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
};

/**
 * The base skeleton primitive. Defaults to `md` radius. Pass
 * `className` for sizing (`h-…`, `w-…`) — every preset below is
 * just this with sensible defaults baked in.
 */
export function Skeleton({
  className,
  rounded = 'md',
  ...rest
}: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn('skeleton-shimmer', ROUNDED_CLASS[rounded], className)}
      {...rest}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Composable presets                                                         */
/* -------------------------------------------------------------------------- */

interface SkeletonTextProps {
  /**
   * Number of lines to render. Each line is ~14px tall with a
   * narrower last line so it reads as a real paragraph.
   */
  lines?: number;
  /** Override the line width via Tailwind class (e.g. `w-3/4`). */
  width?: string;
  className?: string;
}

/** One or more text-line skeletons sized like a real paragraph. */
export function SkeletonText({
  lines = 1,
  width,
  className,
}: SkeletonTextProps) {
  if (lines === 1) {
    return <Skeleton className={cn('h-3.5', width ?? 'w-full', className)} />;
  }
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => {
        const isLast = i === lines - 1;
        return (
          <Skeleton
            key={i}
            className={cn(
              'h-3.5',
              isLast && !width ? 'w-2/3' : (width ?? 'w-full'),
            )}
          />
        );
      })}
    </div>
  );
}

interface SkeletonBlockProps {
  /** Tailwind height class. Defaults to `h-32`. */
  height?: string;
  className?: string;
}

/** A generic rectangular block — use for image placeholders, hero cards, etc. */
export function SkeletonBlock({
  height = 'h-32',
  className,
}: SkeletonBlockProps) {
  return <Skeleton className={cn(height, 'w-full', className)} rounded="lg" />;
}

interface SkeletonCircleProps {
  /** Tailwind size class (`h-X w-X`). Defaults to `h-10 w-10`. */
  size?: string;
  className?: string;
}

/** A circular skeleton — avatars, status dots, icon containers. */
export function SkeletonCircle({
  size = 'h-10 w-10',
  className,
}: SkeletonCircleProps) {
  return <Skeleton className={cn(size, className)} rounded="full" />;
}

interface SkeletonButtonProps {
  /** Tailwind width class. Defaults to `w-24`. */
  width?: string;
  /** Tailwind height class. Defaults to `h-11` (matches Button md). */
  height?: string;
  className?: string;
}

/** Sized like a primary `<Button size="md">`. */
export function SkeletonButton({
  width = 'w-24',
  height = 'h-11',
  className,
}: SkeletonButtonProps) {
  return <Skeleton className={cn(height, width, className)} rounded="md" />;
}

/** Stat pill (matches the `<CountPill>` shape on the invite list). */
export function SkeletonStatPill({ className }: { className?: string }) {
  return <Skeleton className={cn('h-6 w-20', className)} rounded="full" />;
}

/** Form input (`h-11`, full width by default). */
export function SkeletonInput({ className }: { className?: string }) {
  return <Skeleton className={cn('h-11 w-full', className)} rounded="md" />;
}

/** Form select — same shape as `SkeletonInput` but semantically distinct. */
export function SkeletonSelect({ className }: { className?: string }) {
  return <Skeleton className={cn('h-11 w-full', className)} rounded="md" />;
}

interface SkeletonCardProps {
  className?: string;
  children?: React.ReactNode;
}

/**
 * Card shell — the bordered surface only. Compose your own bones
 * inside via `children`. Useful when the loading state should keep
 * the card chrome visible while only the contents shimmer.
 */
export function SkeletonCard({ className, children }: SkeletonCardProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'rounded-lg border border-[hsl(var(--skeleton-border))] bg-background-elev p-6',
        className,
      )}
    >
      {children}
    </div>
  );
}

interface SkeletonTableProps {
  /** Column widths as Tailwind classes — also determines column count. */
  columns: string[];
  /** Row count. Defaults to 6. */
  rows?: number;
  /** Show a header row of skeleton labels. */
  showHeader?: boolean;
  className?: string;
}

/**
 * Generic table skeleton — header + N rows of N columns.
 *
 * Pass column widths as Tailwind classes (`['w-32', 'w-48', ...]`)
 * so the skeleton matches the real table's column distribution
 * exactly. Anything more specific (chips, badges, action menus)
 * should be composed inline rather than parameterised here — the
 * `InviteListSkeleton` is the example of that pattern.
 */
export function SkeletonTable({
  columns,
  rows = 6,
  showHeader = true,
  className,
}: SkeletonTableProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'overflow-hidden rounded-lg border border-[hsl(var(--skeleton-border))] bg-background-elev',
        className,
      )}
    >
      {showHeader ? (
        <div className="flex items-center gap-4 border-b border-[hsl(var(--skeleton-border))] bg-card/40 px-4 py-3">
          {columns.map((width, i) => (
            <Skeleton key={i} className={cn('h-3', width)} />
          ))}
        </div>
      ) : null}
      <div className="divide-y divide-[hsl(var(--skeleton-border))]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex items-center gap-4 px-4 py-4">
            {columns.map((width, c) => (
              <Skeleton key={c} className={cn('h-4', width)} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
