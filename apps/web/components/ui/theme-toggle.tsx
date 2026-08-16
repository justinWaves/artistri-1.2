'use client';

import * as React from 'react';
import { Sun, Monitor, Moon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/cn';

interface ThemeToggleProps {
  className?: string;
}

type ThemeMode = 'light' | 'system' | 'dark';

const MODES: { value: ThemeMode; label: string; Icon: React.ElementType }[] = [
  { value: 'light',  label: 'Light mode',  Icon: Sun     },
  { value: 'system', label: 'System mode', Icon: Monitor  },
  { value: 'dark',   label: 'Dark mode',   Icon: Moon     },
];

/**
 * Compact 3-state theme segmented control.
 *
 * States: light | system | dark — rendered as three icon buttons
 * inside a shared pill track. The active segment gets a filled
 * capsule background; inactive segments are transparent.
 *
 * Hydration: `mounted` guards the active-state rendering so the
 * server and first-client renders match (both show no active state)
 * before the theme value is read from `localStorage`.
 *
 * Accessibility:
 *   - `role="radiogroup"` on the track, `role="radio"` on each
 *     segment, `aria-checked` reflects active state.
 *   - Keyboard: Tab to group, arrow keys move between options.
 *   - Each segment has a clear `aria-label`.
 *
 * next-themes must have `enableSystem` set on the `<ThemeProvider>`
 * for the system segment to work. This codebase already does
 * (`defaultTheme="dark" enableSystem`). The default is `dark` so
 * first-time visitors land on the canonical investor-facing brand
 * expression; an explicit user choice persisted in `localStorage`
 * always wins over the default.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Active theme value — fall back to undefined pre-mount so
  // no segment shows as active during SSR / first hydration.
  const activeTheme = mounted ? (theme as ThemeMode) : undefined;

  // Keyboard arrow-key navigation within the group.
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    currentIdx: number,
  ) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (currentIdx + 1) % MODES.length;
      setTheme(MODES[next]!.value);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (currentIdx - 1 + MODES.length) % MODES.length;
      setTheme(MODES[prev]!.value);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className={cn(
        // Track — pill container
        'inline-flex items-center gap-0.5 rounded-lg p-0.5',
        'bg-background-soft border border-border/70',
        'dark:bg-[rgba(255,253,249,0.06)] dark:border-[rgba(255,253,249,0.10)]',
        className,
      )}
    >
      {MODES.map(({ value, label, Icon }, idx) => {
        const isActive = activeTheme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            onClick={() => setTheme(value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              // Segment shape
              'relative inline-flex h-7 w-7 items-center justify-center rounded-md',
              'transition-all duration-200 ease-editorial',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background',
              isActive
                ? [
                    // Active capsule
                    'bg-background text-foreground shadow-whisper',
                    'dark:bg-[rgba(255,253,249,0.12)] dark:text-[rgba(255,253,249,0.90)]',
                  ]
                : [
                    // Inactive — transparent, muted icon
                    'text-muted-foreground hover:text-foreground',
                    'dark:hover:text-[rgba(255,253,249,0.70)]',
                  ],
            )}
          >
            <Icon size={13} strokeWidth={isActive ? 2 : 1.5} />
          </button>
        );
      })}
    </div>
  );
}
