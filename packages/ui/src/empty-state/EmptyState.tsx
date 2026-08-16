import * as React from 'react';

import { cn } from '../cn';

/**
 * EmptyState — for dashboards, libraries, and onboarding moments
 * where the user has not yet produced or saved anything. Centered,
 * editorial, never marketing-heavy. Avoid emoji or illustration —
 * keep the brand quiet so the user feels invited, not lectured.
 */

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Short uppercase eyebrow (e.g. "YOUR LIBRARY"). */
  eyebrow?: string;
  /** Headline — one short sentence. */
  title: string;
  /** Supporting body — at most two sentences. */
  description?: string;
  /** Optional actions slot (typically `<Button>` elements). */
  actions?: React.ReactNode;
}

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState(
    { className, eyebrow, title, description, actions, ...rest },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center justify-center text-center',
          'rounded-card border border-dashed border-border-clay bg-canvas/40',
          'px-8 py-16 mx-auto max-w-prose',
          className,
        )}
        {...rest}
      >
        {eyebrow && (
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h3 className="mt-3 text-xl font-semibold leading-snug text-foreground">
          {title}
        </h3>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {actions && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {actions}
          </div>
        )}
      </div>
    );
  },
);
