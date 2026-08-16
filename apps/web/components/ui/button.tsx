import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

/**
 * Artistrí button system.
 *
 * Variants are emotional, not visual:
 *   - primary  → the page's principal action. Inverted ink-on-paper / paper-on-ink.
 *   - secondary→ a respected alternative. Outlined, soft surface.
 *   - ghost    → low-emphasis text action. Hover surfaces a quiet wash.
 *   - outline  → explicit border, transparent fill. For toolbars + admin.
 *   - luxury   → bronze-tinted gallery-opening CTA, with a sheen on hover.
 *   - quiet    → near-invisible until hovered. For inline links-as-buttons.
 *
 * Sizes lean editorial — slightly more padding than typical SaaS buttons.
 */
const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md',
    'text-sm font-medium leading-none',
    'transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-editorial',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
    'focus-visible:ring-offset-background',
    'disabled:pointer-events-none disabled:opacity-50',
    'select-none',
  ].join(' '),
  {
    variants: {
      variant: {
        primary:
          'bg-foreground text-background hover:bg-foreground-soft active:translate-y-[1px] shadow-ambient',
        secondary:
          'bg-background-elev text-foreground border border-border hover:border-border-strong hover:bg-card',
        ghost:
          'bg-transparent text-foreground hover:bg-card/60',
        outline:
          'bg-transparent text-foreground border border-border-strong hover:bg-card/60',
        luxury: [
          'cta-sheen bg-bronze text-background border border-bronze',
          'hover:bg-bronze/90 hover:shadow-raised active:translate-y-[1px]',
        ].join(' '),
        quiet:
          'bg-transparent text-foreground-soft hover:text-foreground hover:bg-card/40',
        destructive:
          'bg-destructive text-background hover:bg-destructive/90 active:translate-y-[1px]',
      },
      size: {
        sm: 'h-9 px-4 py-2 text-xs',
        md: 'h-11 px-6 py-2.5 text-sm',
        lg: 'h-12 px-7 py-3 text-base',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}

function Button({ className, variant, size, asChild = false, ref, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
