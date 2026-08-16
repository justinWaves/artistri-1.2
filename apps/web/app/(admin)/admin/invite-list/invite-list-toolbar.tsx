'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Search, X } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { ACCOUNT_TYPES, INVITE_STATUSES } from '@/lib/invite/schema';
// Type-only import from the shared module — never reach into the
// server-only `invite-queries` module from a client component.
import type { InviteListSort } from '@/lib/admin/invite-list-shared';
import { useInviteListNavigation } from './invite-list-pending';

type StatusValue = 'all' | (typeof INVITE_STATUSES)[number];
type AccountTypeValue = 'all' | (typeof ACCOUNT_TYPES)[number];
type ConversionValue = 'all' | 'unconverted' | 'converted';

const STATUS_OPTIONS: ReadonlyArray<{
  value: StatusValue;
  label: string;
}> = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'invited', label: 'Invited' },
  { value: 'converted', label: 'Converted' },
  { value: 'archived', label: 'Archived' },
];

const ACCOUNT_TYPE_OPTIONS: ReadonlyArray<{
  value: AccountTypeValue;
  label: string;
}> = [
  { value: 'all', label: 'All types' },
  { value: 'collector', label: 'Collector' },
  { value: 'creator', label: 'Creator' },
  { value: 'curator', label: 'Curator' },
  { value: 'venue', label: 'Venue' },
];

const CONVERSION_OPTIONS: ReadonlyArray<{
  value: ConversionValue;
  label: string;
}> = [
  { value: 'unconverted', label: 'Unconverted' },
  { value: 'converted', label: 'Converted' },
  { value: 'all', label: 'All' },
];

const SORT_OPTIONS: ReadonlyArray<{ value: InviteListSort; label: string }> = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'updated', label: 'Recently updated' },
];

interface InviteListToolbarProps {
  /** Echoed back from the server so the controls hydrate consistent. */
  initial: {
    search: string;
    status: StatusValue;
    accountType: AccountTypeValue;
    conversion: ConversionValue;
    sort: InviteListSort;
  };
}

/**
 * Search + filter toolbar for the admin Invite List.
 *
 * # State model
 *
 *   - URL is the source of truth. Every control writes to the URL
 *     via `router.replace`, which re-runs the server component
 *     and re-fetches with the new filters.
 *   - Search input is debounced ~250 ms so typing doesn't fire
 *     ten queries.
 *   - Resetting any filter also resets `?page=1` so the user
 *     doesn't end up on an empty page after narrowing.
 *
 * # Why the shared transition
 *
 * `router.replace()` triggers a server re-render. Starting it inside
 * the transition shared via `InviteListPendingProvider` (see
 * `invite-list-pending.tsx`) keeps input responsive AND lets the
 * table swap to the skeleton shimmer while the new render streams in.
 *
 * # Layout (0015)
 *
 *   - Status / Account type / Conversion render as **pill-chip
 *     groups**. Click-to-select with a click-to-deselect back to
 *     the default. Active chips get the ember-tinted treatment
 *     already in use elsewhere in the admin surface.
 *   - **Sort** stays as a native `<select>` — it's a single-choice
 *     control where a chip group would add noise.
 *   - Below the controls, an **Active filters** summary strip
 *     shows the currently-applied non-default filters as
 *     dismissible chips, with a `Clear all` link. Lets admins
 *     see at a glance what's narrowing the list and reset
 *     everything in one tap.
 */
export function InviteListToolbar({ initial }: InviteListToolbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Shared with the pagination footer via context so the table can
  // shimmer while ANY invite-list navigation is in flight.
  const { startNavigation } = useInviteListNavigation();

  const [search, setSearch] = useState(initial.search);

  // Track the pending debounce so the explicit Search button (or
  // pressing Enter) can cancel it and commit immediately.
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const commitSearch = useCallback(
    (value: string) => {
      const current = searchParams.get('search') ?? '';
      if (current === value) return;
      const next = new URLSearchParams(searchParams);
      if (value) {
        next.set('search', value);
      } else {
        next.delete('search');
      }
      // Only reset page when the search value actually changed.
      // The `if (current === value) return` above already short-
      // circuits the no-op case, so this assignment is safe.
      next.delete('page');
      startNavigation(() => {
        router.replace(`?${next.toString()}`, { scroll: false });
      });
    },
    [router, searchParams, startNavigation],
  );

  // Debounce the search query — 250 ms is short enough to feel live
  // and long enough that a fast typist isn't firing a query per key.
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      commitSearch(search);
    }, 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, commitSearch]);

  // Flushes any pending debounce and commits the current value
  // immediately. Bound to the form's submit (Search button + Enter).
  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (debounceRef.current) clearTimeout(debounceRef.current);
      commitSearch(search);
    },
    [commitSearch, search],
  );

  /**
   * Set or clear a URL search param and reset to page 1. `defaultValue`
   * is the value that should *not* be written (kept implicit via param
   * absence) — keeps the URL clean when admins land on the default
   * configuration.
   */
  const updateParam = useCallback(
    (key: string, value: string, defaultValue?: string) => {
      const next = new URLSearchParams(searchParams);
      if (value === defaultValue || !value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      next.delete('page');
      startNavigation(() => {
        router.replace(`?${next.toString()}`, { scroll: false });
      });
    },
    [router, searchParams, startNavigation],
  );

  const clearAll = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    for (const key of ['search', 'status', 'accountType', 'conversion', 'sort', 'page']) {
      next.delete(key);
    }
    setSearch('');
    startNavigation(() => {
      const qs = next.toString();
      router.replace(qs ? `?${qs}` : '/admin/invite-list', { scroll: false });
    });
  }, [router, searchParams, startNavigation]);

  const statusValue = useMemo(() => initial.status, [initial.status]);
  const accountTypeValue = useMemo(
    () => initial.accountType,
    [initial.accountType],
  );
  const conversionValue = useMemo(
    () => initial.conversion,
    [initial.conversion],
  );
  const sortValue = useMemo(() => initial.sort, [initial.sort]);

  // Active filter summary chips — only show non-default values.
  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; clear: () => void }> = [];
    if (initial.search) {
      chips.push({
        key: 'search',
        label: `Search: "${truncate(initial.search, 24)}"`,
        clear: () => {
          setSearch('');
          updateParam('search', '', '');
        },
      });
    }
    if (statusValue !== 'all') {
      const opt = STATUS_OPTIONS.find((o) => o.value === statusValue);
      chips.push({
        key: 'status',
        label: `Status: ${opt?.label ?? statusValue}`,
        clear: () => updateParam('status', 'all', 'all'),
      });
    }
    if (accountTypeValue !== 'all') {
      const opt = ACCOUNT_TYPE_OPTIONS.find((o) => o.value === accountTypeValue);
      chips.push({
        key: 'accountType',
        label: `Type: ${opt?.label ?? accountTypeValue}`,
        clear: () => updateParam('accountType', 'all', 'all'),
      });
    }
    if (conversionValue !== 'unconverted') {
      const opt = CONVERSION_OPTIONS.find((o) => o.value === conversionValue);
      chips.push({
        key: 'conversion',
        label: `Conversion: ${opt?.label ?? conversionValue}`,
        clear: () => updateParam('conversion', 'unconverted', 'unconverted'),
      });
    }
    return chips;
  }, [
    initial.search,
    statusValue,
    accountTypeValue,
    conversionValue,
    updateParam,
  ]);

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <span
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          >
            <Search size={16} strokeWidth={1.75} />
          </span>
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search invite list by name, email, or phone"
            placeholder="Search by name, email, or phone…"
            className="pl-10 pr-10"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <X size={14} strokeWidth={1.75} />
            </button>
          ) : null}
        </div>
        <button
          type="submit"
          className={cn(
            'inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-foreground px-4 text-sm font-medium text-background transition-[background-color,transform] duration-200',
            'hover:bg-foreground-soft active:translate-y-[1px]',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          )}
        >
          <Search size={14} strokeWidth={2} aria-hidden />
          <span>Search</span>
        </button>
      </form>

      {/* Pill-chip filter groups + sort dropdown. */}
      <div className="space-y-3">
        <ChipFilterGroup
          label="Status"
          value={statusValue}
          options={STATUS_OPTIONS}
          defaultValue="all"
          onChange={(value) => updateParam('status', value, 'all')}
        />
        <ChipFilterGroup
          label="Account type"
          value={accountTypeValue}
          options={ACCOUNT_TYPE_OPTIONS}
          defaultValue="all"
          onChange={(value) => updateParam('accountType', value, 'all')}
        />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <ChipFilterGroup
            label="Conversion"
            value={conversionValue}
            options={CONVERSION_OPTIONS}
            defaultValue="unconverted"
            onChange={(value) => updateParam('conversion', value, 'unconverted')}
          />
          <SortSelect
            value={sortValue}
            onChange={(v) => updateParam('sort', v, 'newest')}
          />
        </div>
      </div>

      {/* Active filters summary strip. */}
      {activeChips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
          <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
            Active
          </span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border border-ember/40 bg-ember/8 px-3 py-1',
                'font-mono text-[0.6875rem] tracking-[0.04em] text-ember',
                'transition-colors hover:bg-ember/12',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              )}
              aria-label={`Clear ${chip.label}`}
            >
              <span>{chip.label}</span>
              <X size={12} strokeWidth={2} aria-hidden />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:underline"
          >
            Clear all
          </button>
        </div>
      ) : null}
    </div>
  );
}

/* -------------------- Subcomponents -------------------- */

interface ChipFilterGroupProps<T extends string> {
  label: string;
  value: T;
  defaultValue: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
}

function ChipFilterGroup<T extends string>({
  label,
  value,
  defaultValue,
  options,
  onChange,
}: ChipFilterGroupProps<T>) {
  return (
    <div className="space-y-1.5">
      <span className="block font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex flex-wrap items-center gap-1.5"
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                // Click on the active chip toggles back to default —
                // matches the chip-group convention elsewhere in the
                // admin surface.
                if (active) {
                  onChange(defaultValue);
                } else {
                  onChange(opt.value);
                }
              }}
              className={cn(
                'inline-flex items-center rounded-full border px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.12em] transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                active
                  ? 'border-ember/50 bg-ember/10 text-ember hover:bg-ember/14'
                  : 'border-border bg-background-elev text-foreground-soft hover:border-border-strong hover:text-foreground dark:border-border-clay/50 dark:hover:border-border-clay/75',
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SortSelect({
  value,
  onChange,
}: {
  value: InviteListSort;
  onChange: (next: InviteListSort) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2">
      <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        Sort
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as InviteListSort)}
        className={cn(
          'h-9 rounded-md border bg-background-elev px-2 pr-3 text-sm text-foreground',
          'border-border dark:border-border-clay/50',
          'transition-[border-color,box-shadow] duration-200',
          'hover:border-border-strong dark:hover:border-border-clay/75',
          'focus-visible:border-ember/55 focus-visible:outline-none focus-visible:[box-shadow:0_0_0_3px_hsl(var(--ember)/0.14)]',
        )}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}
