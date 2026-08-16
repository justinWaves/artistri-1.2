import * as React from 'react';

import { cn } from '../cn';

/**
 * Composable form-field helpers. `<FieldHint>` is a quiet helper line
 * under an input; `<FieldError>` styles the same slot as an error.
 * Wire them with `aria-describedby` on the input for accessibility.
 */

export interface FieldHintProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export const FieldHint = React.forwardRef<HTMLParagraphElement, FieldHintProps>(
  function FieldHint({ className, ...rest }, ref) {
    return (
      <p
        ref={ref}
        className={cn('text-xs text-muted-foreground leading-snug', className)}
        {...rest}
      />
    );
  },
);

export interface FieldErrorProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export const FieldError = React.forwardRef<HTMLParagraphElement, FieldErrorProps>(
  function FieldError({ className, role = 'alert', ...rest }, ref) {
    return (
      <p
        ref={ref}
        role={role}
        className={cn('text-xs text-destructive leading-snug', className)}
        {...rest}
      />
    );
  },
);
