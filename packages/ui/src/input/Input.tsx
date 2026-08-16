import * as React from 'react';

import { cn } from '../cn';

/**
 * Canonical Artistrí input — premium focus state via soft glow
 * (single 1px Ember edge + low-alpha box-shadow halo). Avoids the
 * default browser ring + offset combination because that reads as
 * a doubled error ring at low DPI.
 *
 * Pair with `<Label>` and (optionally) `<FieldHint>` /
 * `<FieldError>` for accessibility-friendly form composition.
 */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** When set, switches the input into the error visual state. */
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, type = 'text', invalid, ...rest }, ref) {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={invalid || undefined}
        className={cn(
          'h-12 w-full rounded-md border border-border-clay bg-canvas px-4 text-sm text-foreground',
          'placeholder:text-muted-foreground',
          'transition-[border-color,box-shadow] duration-300',
          'hover:border-stone',
          'focus:outline-none',
          // Premium soft glow focus.
          'focus-visible:border-ember/70',
          'focus-visible:[box-shadow:0_0_0_3px_hsl(var(--ember)/0.16)]',
          'aria-[invalid=true]:border-destructive',
          'aria-[invalid=true]:focus-visible:border-destructive',
          'aria-[invalid=true]:focus-visible:[box-shadow:0_0_0_3px_hsl(var(--destructive)/0.18)]',
          'disabled:cursor-not-allowed disabled:opacity-60',
          className,
        )}
        {...rest}
      />
    );
  },
);
