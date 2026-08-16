'use client';

import Link from 'next/link';
import * as React from 'react';

import { cn } from '@/lib/cn';
import { ACCENT_CLASSES, SIGNUP_MODES, type SignupMode } from './signup-modes';
import { useSignupMode } from './SignupModeProvider';

interface SignupModeSelectorProps {
  /**
   * Click behavior:
   *
   *   `'link'`   — each selector is a `<Link>` and click navigates
   *                immediately. Used on desktop where the selectors
   *                ARE the primary CTAs.
   *   `'select'` — each selector is a `<button role="tab">` and
   *                click only updates the active mode. Navigation
   *                belongs to the preview's CTA. Used on mobile
   *                where the user can see the preview update right
   *                below before committing.
   *
   * Hover/focus behavior is identical for both variants — both
   * update the active mode so the preview crossfades.
   */
  variant: 'link' | 'select';
  className?: string;
  /** Layout — `grid` is the 2 × 2 default, `row` lays them horizontally. */
  layout?: 'grid' | 'row';
}

/**
 * Mode selector grid for the `/signup` gateway.
 *
 * State is read from `<SignupModeProvider>` via `useSignupMode()`.
 * Render two instances on the page (one per breakpoint) — see
 * `apps/web/app/signup/page.tsx`.
 *
 * Visual:
 *
 *   ┌───────────────┬───────────────┐
 *   │ ▔▔▔▔▔ (rail)  │  ─────        │
 *   │ Collector     │ Creator       │
 *   │ COLLECT       │ RELEASE       │
 *   ├───────────────┼───────────────┤
 *   │ Curator       │ Venue         │
 *   │ SHAPE         │ HOST          │
 *   └───────────────┴───────────────┘
 */
export function SignupModeSelector({
  variant,
  className,
  layout = 'grid',
}: SignupModeSelectorProps) {
  const { activeMode, setActiveMode } = useSignupMode();

  return (
    <div
      role={variant === 'select' ? 'tablist' : undefined}
      aria-label={variant === 'select' ? 'Choose a signup mode' : undefined}
      className={cn(
        layout === 'grid'
          ? 'grid grid-cols-2 gap-3 sm:gap-4'
          : 'flex flex-wrap gap-3 sm:gap-4',
        className,
      )}
    >
      {SIGNUP_MODES.map((mode) => (
        <SelectorItem
          key={mode.id}
          mode={mode}
          isActive={mode.id === activeMode}
          variant={variant}
          onSelect={setActiveMode}
        />
      ))}
    </div>
  );
}

interface SelectorItemProps {
  mode: SignupMode;
  isActive: boolean;
  variant: 'link' | 'select';
  onSelect: (id: SignupMode['id']) => void;
}

function SelectorItem({ mode, isActive, variant, onSelect }: SelectorItemProps) {
  const a = ACCENT_CLASSES[mode.accent];

  // Base styling shared between Link and button.
  //
  // # Card vs button posture
  //
  // The earlier pass shipped these as roomy "content cards" with a
  // 3-line clarifier sentence. That made the page read as a content
  // sandwich (cards + cinematic preview) and let the preview's CTA
  // pill compete for primacy. We've since cut the clarifier down to
  // 2–3 words, so this geometry tightens to match — shorter min-h,
  // less padding, a corner radius that reads more like a button than
  // a card. Net result: four tactile CTAs that obviously expect a
  // tap, not four reading panels.
  const baseClasses = cn(
    'group relative flex flex-col items-start justify-start',
    'gap-1 rounded-2xl px-4 text-left sm:px-5',
    // Tighter padding — top sits below the 2px accent rail.
    'pb-3 pt-3.5 lg:pb-3.5 lg:pt-4',
    // Heights sized for label + verb + 2-word clarifier on the
    // narrow column, then slightly taller on lg where the spec
    // shows them at a calmer rhythm.
    'min-h-[96px] sm:min-h-[104px] lg:min-h-[118px]',
    'border backdrop-blur-sm',
    'transition-all duration-200 ease-out',
    isActive
      ? cn(
          // Active: accent-tinted surface + slight lift. The soft
          // wash is the primary selection signal; the rail (below)
          // provides the colour identity.
          a.bgSoft,
          'border-border -translate-y-px',
          'shadow-[0_6px_24px_rgba(0,0,0,0.10)] dark:shadow-[0_10px_36px_rgba(0,0,0,0.32)]',
        )
      : cn(
          // Inactive: quiet but obviously interactive.
          'bg-card/50 border-border/50 hover:border-border hover:bg-card/75',
          'shadow-[0_1px_3px_rgba(0,0,0,0.04)]',
          'motion-safe:hover:-translate-y-px',
        ),
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    a.ring,
    'cursor-pointer',
  );

  const inner = (
    <>
      {/* Top accent rail — strong color when active, hairline when not */}
      <span
        aria-hidden
        className={cn(
          'absolute left-3.5 right-3.5 top-0 rounded-b-full transition-all duration-300 ease-out sm:left-4 sm:right-4',
          isActive
            ? cn(a.bg, 'h-[3px] opacity-100')
            : 'h-[2px] bg-border/40 opacity-50',
        )}
      />

      {/* Primary label — large, readable. Slightly smaller than the
          previous pass to match the tighter button posture. */}
      <span
        className={cn(
          'font-sans font-semibold leading-[1.05] tracking-[-0.015em]',
          'text-[1.15rem] sm:text-[1.25rem] lg:text-[1.3rem]',
          'transition-colors duration-200',
          isActive
            ? 'text-foreground'
            : 'text-foreground/85 group-hover:text-foreground',
        )}
      >
        {mode.label}
      </span>

      {/* Secondary verb — accent-colored when active */}
      <span
        className={cn(
          'font-mono text-[0.65rem] font-semibold uppercase tracking-[0.18em] sm:text-[0.6875rem]',
          'transition-colors duration-200',
          isActive ? a.text : 'text-muted-foreground',
        )}
      >
        {mode.verb}
      </span>

      {/* Clarifier — 2–3 word supporting line (e.g. "Collect culture").
          Sentence case, quiet weight; functions as a footnote, not a
          description sentence. Kept short enough to never wrap on the
          narrow 2-column mobile grid. */}
      <span
        className={cn(
          'mt-0.5 text-[0.75rem] leading-snug sm:text-[0.8rem]',
          'transition-colors duration-200',
          isActive
            ? 'text-foreground/65'
            : 'text-foreground/45 group-hover:text-foreground/60',
        )}
      >
        {mode.clarifier}
      </span>
    </>
  );

  // Hover/focus — both variants surface the mode in the preview.
  const previewHandlers = {
    onMouseEnter: () => onSelect(mode.id),
    onFocus: () => onSelect(mode.id),
  };

  if (variant === 'link') {
    return (
      <Link
        href={mode.href}
        prefetch
        aria-label={`Continue as ${mode.label}`}
        aria-current={isActive ? 'page' : undefined}
        className={baseClasses}
        {...previewHandlers}
      >
        {inner}
      </Link>
    );
  }

  // Mobile `select` variant — surfaced as a tablist whose tabs are
  // role cards. `aria-selected` is the canonical state attribute
  // for role="tab" (aria-pressed is invalid here per WAI-ARIA), and
  // the `aria-label` reframes the action so it reads as "Select
  // Collector" rather than just announcing the card title.
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      aria-label={`Select ${mode.label}`}
      tabIndex={isActive ? 0 : -1}
      onClick={() => onSelect(mode.id)}
      className={baseClasses}
      {...previewHandlers}
    >
      {inner}
    </button>
  );
}
