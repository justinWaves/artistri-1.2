import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../cn';

/**
 * Surface — the canonical Artistrí "panel". Use as the base for
 * cards, dialogs, side panels, and feature surfaces. Variants
 * describe a *material*, not a use case:
 *
 *   - `paper`    Warm cream background with quiet border.
 *   - `canvas`   Slightly cooler cream (denser; for tertiary panels).
 *   - `glass`    Translucent + blurred (for floating surfaces).
 *   - `night`    Dark plum panel (use even in light mode for media).
 *   - `elevated` Like `paper` but with the canonical soft shadow.
 *
 * Components that need extra structure (`Card`, `WorkCard`, etc.)
 * compose this primitive.
 */
export const surfaceVariants = cva(
  'rounded-card border transition-colors duration-300',
  {
    variants: {
      variant: {
        paper: 'bg-paper text-foreground border-border-clay',
        canvas: 'bg-canvas text-foreground border-border-clay',
        glass:
          'bg-canvas/72 text-foreground border-border-clay/70 backdrop-blur-md backdrop-saturate-150',
        night: 'bg-night-surface text-paper border-deep-plum',
        elevated:
          'bg-paper text-foreground border-border-clay shadow-soft',
      },
      padding: {
        none: 'p-0',
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
        xl: 'p-10',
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
  /** Render as a different element (e.g. `as="article"` for semantics). */
  as?: keyof React.JSX.IntrinsicElements;
}

export const Surface = React.forwardRef<HTMLDivElement, SurfaceProps>(function Surface(
  { className, variant, padding, as = 'div', ...rest },
  ref,
) {
  const Comp = as as React.ElementType;
  return (
    <Comp
      ref={ref}
      className={cn(surfaceVariants({ variant, padding }), className)}
      {...rest}
    />
  );
});
