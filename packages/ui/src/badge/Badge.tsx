import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../cn';

/**
 * Canonical Artistrí badge — the small, semantic chip that labels
 * works, profiles, journeys, and credits. Variants are bound to
 * meaning, not just color: `support` is always Ember; `discovery`
 * is always Sonic Violet; `live` is always Mint Signal. Don't reach
 * for a generic color when you mean an account-type / state badge.
 */
export const badgeVariants = cva(
  [
    'inline-flex items-center gap-1.5 rounded-pill',
    'px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.18em]',
    'border transition-colors duration-300',
  ].join(' '),
  {
    variants: {
      variant: {
        // Neutral medium — for medium / format labels (`MUSIC`, `PRINT`).
        medium: 'bg-canvas text-foreground border-border-clay',

        // Verified creator (deep ink). Communicates trust without color.
        verified:
          'bg-ink text-paper border-ink',

        // Provenance / archival — warm parchment, sepia ink.
        provenance:
          'bg-parchment text-foreground border-border-clay',

        // Journey marker — Sonic Violet (discovery / story).
        journey:
          'bg-violet/12 text-violet border-violet/30',

        // Credit / support moment — Ember Coral.
        credit:
          'bg-ember/14 text-ember border-ember/30',

        // Venue chip — Forest Shadow tint.
        venue:
          'bg-forest-shadow/10 text-forest-shadow border-forest-shadow/30',

        // Curator chip — Deep Plum.
        curator:
          'bg-deep-plum/10 text-deep-plum border-deep-plum/30',

        // Collector chip — neutral canvas, distinguishable from `medium`
        // by a slightly heavier border.
        collector:
          'bg-canvas text-stone border-stone/40',

        // Status (e.g. "Live", "Scheduled") — Mint Signal for live,
        // muted for the rest. Caller picks via children copy.
        status:
          'bg-mint/16 text-foreground border-mint/40',
      },
    },
    defaultVariants: {
      variant: 'medium',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { className, variant, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant }), className)}
      {...rest}
    />
  );
});
