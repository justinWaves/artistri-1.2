import * as React from 'react';

import { cn } from '../cn';
import { Surface, type SurfaceProps } from '../surface/Surface';

/**
 * Generic Artistrí card. Wraps `<Surface variant="elevated">` with
 * structural sub-components (`CardHeader`, `CardTitle`, `CardEyebrow`,
 * `CardBody`, `CardFooter`) so most consumer pages can compose
 * editorial layouts without re-defining spacing.
 *
 * For domain-specific cards (Work, Journey, Account Type), use the
 * dedicated components rather than re-implementing them here.
 */
export type CardProps = Omit<SurfaceProps, 'variant'> & {
  /** Visual material — defaults to `elevated` (the workhorse). */
  variant?: SurfaceProps['variant'];
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, variant = 'elevated', padding = 'lg', ...rest },
  ref,
) {
  return (
    <Surface
      ref={ref}
      variant={variant}
      padding={padding}
      className={cn('flex flex-col gap-4', className)}
      {...rest}
    />
  );
});

export const CardEyebrow = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(function CardEyebrow({ className, ...rest }, ref) {
  return (
    <p
      ref={ref}
      className={cn(
        'font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground',
        className,
      )}
      {...rest}
    />
  );
});

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(function CardTitle({ className, children, ...rest }, ref) {
  return (
    <h3
      ref={ref}
      className={cn('text-lg font-semibold leading-snug text-foreground', className)}
      {...rest}
    >
      {children}
    </h3>
  );
});

export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CardHeader({ className, ...rest }, ref) {
  return <div ref={ref} className={cn('flex flex-col gap-1', className)} {...rest} />;
});

export const CardBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CardBody({ className, ...rest }, ref) {
  return (
    <div
      ref={ref}
      className={cn('text-sm leading-relaxed text-muted-foreground', className)}
      {...rest}
    />
  );
});

export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CardFooter({ className, ...rest }, ref) {
  return (
    <div
      ref={ref}
      className={cn('mt-2 flex items-center justify-between gap-2', className)}
      {...rest}
    />
  );
});
