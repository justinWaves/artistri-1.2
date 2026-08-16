import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * Artistrí input primitive.
 *
 * Visually quiet so it disappears into the editorial layout, but with a
 * tactile focus state (border swap to brand red, soft ring offset against
 * the page background). Pair with a {@link Label} or with `aria-label` —
 * never ship a placeholder-as-label.
 *
 * Aspect choices:
 *  - `h-12` (48px) — generous tap target + matches Button's "lg/cta" size,
 *    the size we ship on premium auth surfaces.
 *  - rounded-md, matches Button geometry.
 *  - `bg-background-elev` — slightly lifted from page background, so the
 *    field reads as an interactive surface even in dark mode where the
 *    page color is near-black.
 *  - `aria-[invalid=true]` flips the border to destructive and lets the
 *    upstream form decide when to set that flag.
 */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  ref?: React.Ref<HTMLInputElement>;
}

function Input({ className, type = 'text', ref, ...props }: InputProps) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        'h-12 w-full rounded-md border bg-background-elev px-4 text-sm text-foreground',
        // Light: standard neutral border. Dark: warm clay tint so the
        // input reads as an intentional surface against the ink background
        // rather than a cold gray ghost.
        'border-border dark:border-border-clay/50',
        'placeholder:text-muted-foreground',
        'transition-[border-color,box-shadow] duration-200 ease-editorial',
        'hover:border-border-strong dark:hover:border-border-clay/75',
        'focus:outline-none',
        // Focus: ember-tinted border + soft glow. Keeps the ember/coral
        // brand language consistent with the sign-in button above.
        'focus-visible:border-ember/55 dark:focus-visible:border-ember/45',
        'focus-visible:[box-shadow:0_0_0_3px_hsl(var(--ember)/0.14)]',
        'aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:border-destructive',
        'aria-[invalid=true]:focus-visible:[box-shadow:0_0_0_3px_hsl(var(--destructive)/0.18)]',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
      {...props}
    />
  );
}

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /**
   * "eyebrow" sets the small-caps mono treatment used elsewhere on the
   * site (provenance row, section labels). "plain" is a regular sans
   * label for forms that want a softer voice.
   */
  variant?: 'eyebrow' | 'plain';
  ref?: React.Ref<HTMLLabelElement>;
}

function Label({ className, variant = 'eyebrow', ref, ...props }: LabelProps) {
  return (
    <label
      ref={ref}
      className={cn(
        'block text-foreground',
        variant === 'eyebrow'
          ? 'font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground'
          : 'text-sm font-medium',
        className,
      )}
      {...props}
    />
  );
}

export { Input, Label };
