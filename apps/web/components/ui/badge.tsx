import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

/**
 * Artistrí badge — the "museum placard" voice.
 *
 * Variants are semantic, not decorative:
 *   - medium      → describes the work's medium (Music, Visual art, Mixed)
 *   - verified    → creator identity has been verified
 *   - provenance  → editorial provenance flag (Curator's pick, First light, etc.)
 *   - edition     → numbered/limited edition signal
 *   - process     → indicates a process clip / behind-the-scenes is available
 *   - status      → pipeline state (Draft, Published, In review)
 *   - neutral     → fallback / generic
 */
const badgeVariants = cva(
  [
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1',
    'font-mono text-[0.6875rem] uppercase leading-none',
    'border ring-0',
  ].join(' '),
  {
    variants: {
      variant: {
        medium:
          'bg-card/60 text-foreground-soft border-border tracking-[0.16em]',
        verified:
          'bg-accent-muted text-accent border-accent/30 tracking-[0.16em]',
        provenance:
          'bg-bronze-soft text-bronze border-bronze/30 tracking-[0.18em]',
        edition:
          'bg-verdigris-soft text-verdigris border-verdigris/30 tracking-[0.16em]',
        process:
          'bg-card/40 text-foreground-soft border-border tracking-[0.16em]',
        status:
          'bg-background-soft text-muted-foreground border-border tracking-[0.16em]',
        neutral:
          'bg-card/60 text-foreground-soft border-border tracking-[0.16em]',
        success:
          'bg-success/10 text-success border-success/30 tracking-[0.16em]',
        warn:
          'bg-warn/10 text-warn border-warn/30 tracking-[0.16em]',
        danger:
          'bg-destructive-soft text-destructive border-destructive/30 tracking-[0.16em]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  ref?: React.Ref<HTMLSpanElement>;
}

function Badge({ className, variant, ref, ...props }: BadgeProps) {
  return (
    <span ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
