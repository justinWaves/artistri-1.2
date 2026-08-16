import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../cn';

/**
 * Canonical Artistrí button.
 *
 * Variants map to product moments — primary is the workhorse ink-on-
 * paper CTA; `support` is the Ember-tinted "this matters" payment
 * button; `quiet` is for footer / utility links that should still
 * read as buttons.
 */
export const buttonVariants = cva(
  // Base — sane defaults shared across variants.
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap',
    'font-sans font-medium tracking-tight',
    'transition-[background-color,color,border-color,box-shadow,transform] duration-300',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-60',
    'select-none',
  ].join(' '),
  {
    variants: {
      variant: {
        // Workhorse ink-on-paper CTA. Inverts in dark mode automatically.
        primary: [
          'bg-primary text-primary-foreground rounded-pill',
          'hover:opacity-90 active:scale-[0.99]',
          'focus-visible:ring-foreground/40 focus-visible:ring-offset-background',
        ].join(' '),

        // Quiet outlined secondary — paper background, ink edge.
        secondary: [
          'bg-canvas text-ink rounded-pill border border-border-clay',
          'hover:bg-parchment',
          'focus-visible:ring-foreground/30 focus-visible:ring-offset-background',
        ].join(' '),

        // Outlined — for tertiary actions inside cards.
        outline: [
          'bg-transparent text-foreground rounded-pill border border-border-clay',
          'hover:bg-canvas hover:border-stone',
          'focus-visible:ring-foreground/30 focus-visible:ring-offset-background',
        ].join(' '),

        // Ghost — minimal, for menu items / inline actions.
        ghost: [
          'bg-transparent text-foreground rounded-md',
          'hover:bg-canvas',
          'focus-visible:ring-foreground/30 focus-visible:ring-offset-background',
        ].join(' '),

        // Quiet — text-only, used for footers, eyebrows, "more" links.
        quiet: [
          'bg-transparent text-muted-foreground rounded-md',
          'hover:text-foreground',
          'focus-visible:ring-foreground/20 focus-visible:ring-offset-background',
        ].join(' '),

        // Support — Ember-tinted "this matters" CTA. Use for
        // paid / support / direct-relationship moments.
        support: [
          'bg-ember text-ember-foreground rounded-pill',
          'shadow-glow-ember hover:opacity-95 active:scale-[0.99]',
          'focus-visible:ring-ember/40 focus-visible:ring-offset-background',
        ].join(' '),

        // Destructive — confirms a removal / deletion. Use `paper`
        // foreground (warm cream that flips with theme) rather than
        // raw `white` so the button stays in the token system.
        destructive: [
          'bg-destructive text-paper rounded-pill',
          'hover:opacity-95 active:scale-[0.99]',
          'focus-visible:ring-destructive/40 focus-visible:ring-offset-background',
        ].join(' '),
      },
      size: {
        sm: 'h-9 px-3.5 text-sm',
        md: 'h-11 px-5 text-sm',
        lg: 'h-12 px-7 text-base',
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
  /** Render as the underlying child element (e.g. `<a>` for nav links). */
  asChild?: boolean;
}

/**
 * Primitive premium button. Use `asChild` to wrap a router link or
 * any element that should inherit the button's visual treatment.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ className, variant, size, asChild = false, type, ...rest }, ref) {
    const Comp: React.ElementType = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : (type ?? 'button')}
        className={cn(buttonVariants({ variant, size }), className)}
        {...rest}
      />
    );
  },
);
