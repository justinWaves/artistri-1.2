import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

/**
 * Surface — Artistrí's reusable container primitive.
 *
 * Variants:
 *   - paper   → standard card surface, opaque, soft border. Default.
 *   - glass   → translucent + backdrop-blur. Use sparingly, for overlays
 *               or hero clusters; never for primary content.
 *   - quiet   → near-invisible recessed panel for secondary metadata.
 *   - elevated→ floating card with soft shadow. Use for spotlight content.
 *   - bare    → no surface treatment, just the rounded corner. For
 *               composing custom variants without re-implementing radii.
 */
const surfaceVariants = cva(
  'rounded-lg transition-[box-shadow,border-color,background-color] duration-300 ease-editorial',
  {
    variants: {
      variant: {
        paper: 'bg-card text-card-foreground border border-border',
        glass: 'surface-glass text-card-foreground',
        quiet: 'bg-background-soft text-foreground border border-border/60',
        elevated:
          'bg-background-elev text-foreground border border-border shadow-ambient hover:shadow-raised',
        bare: '',
      },
      padding: {
        none: '',
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8 md:p-10',
      },
    },
    defaultVariants: {
      variant: 'paper',
      padding: 'md',
    },
  },
);

export interface SurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof surfaceVariants> {
  as?: 'div' | 'section' | 'article' | 'aside';
  ref?: React.Ref<HTMLDivElement>;
}

function Surface({
  className,
  variant,
  padding,
  as: Comp = 'div',
  ref,
  ...props
}: SurfaceProps) {
  return (
    <Comp
      ref={ref as React.Ref<HTMLDivElement>}
      className={cn(surfaceVariants({ variant, padding }), className)}
      {...props}
    />
  );
}

export { Surface, surfaceVariants };
