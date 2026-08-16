'use client';

import { useActionState, useEffect, useId, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { signInWithMagicLink, type SignInState } from '@/lib/auth/actions';
import { cn } from '@/lib/cn';

interface SignInFormProps {
  redirectTo?: string;
}

const initialState: SignInState = { status: 'idle' };

export function SignInForm({ redirectTo }: SignInFormProps) {
  const [state, formAction, pending] = useActionState(
    signInWithMagicLink,
    initialState,
  );
  const emailId = useId();

  // Mirror server-action transitions as global toasts. The on-page
  // "Check your inbox" panel stays as the primary affordance; the
  // toast just makes the result feel snappy and surfaces above
  // any chrome the user might be looking at.
  const lastStateRef = useRef(state);
  useEffect(() => {
    if (state === lastStateRef.current) return;
    lastStateRef.current = state;
    if (state.status === 'sent') {
      toast.success(`Magic link sent to ${state.email}`, {
        description: 'Check your inbox — it expires in one hour.',
      });
    } else if (state.status === 'error' && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  // Sent state: replace the form with an inline "check your inbox" panel.
  if (state.status === 'sent') {
    return (
      <div className="mt-10 space-y-5 rounded-lg border border-border bg-background-elev p-8">
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-brand-red sm:tracking-[0.22em]">
          Magic link sent
        </p>
        <p className="font-semibold text-2xl leading-snug tracking-display text-foreground">
          Check your inbox.
        </p>
        <p className="text-sm leading-relaxed text-foreground-soft text-pretty">
          We sent a sign-in link to{' '}
          <span className="font-medium text-foreground">{state.email}</span>. Click the
          link and you&apos;ll come back here signed in. Links expire in one hour.
        </p>
        <p className="text-xs text-muted-foreground">
          Didn&apos;t see it? Check spam, or use a different email below.
        </p>
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="redirect" value={redirectTo ?? ''} />
          <input
            id={emailId}
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            defaultValue={state.email}
            autoComplete="email"
            className={inputClass}
          />
          <Button type="submit" variant="ghost" size="sm" disabled={pending}>
            {pending ? 'Sending…' : 'Resend link'}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-10 space-y-5" noValidate>
      <input type="hidden" name="redirect" value={redirectTo ?? ''} />

      <div className="space-y-2">
        <label
          htmlFor={emailId}
          className="block font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground"
        >
          Email
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={state.status === 'error' ? true : undefined}
          aria-describedby={state.status === 'error' ? `${emailId}-error` : undefined}
          className={inputClass}
        />
      </div>

      {state.status === 'error' && state.message ? (
        <p
          id={`${emailId}-error`}
          role="alert"
          className="text-sm text-destructive"
        >
          {state.message}
        </p>
      ) : null}

      <Button type="submit" variant="primary" size="md" disabled={pending}>
        {pending ? 'Sending…' : 'Send magic link'}
      </Button>

      <p className="text-xs leading-relaxed text-muted-foreground">
        We&apos;ll email you a one-time sign-in link — no password required.
      </p>
    </form>
  );
}

const inputClass = cn(
  'h-11 w-full rounded-md border border-border bg-background-elev px-4 text-sm text-foreground',
  'placeholder:text-muted-foreground',
  'transition-colors duration-200 ease-editorial',
  'hover:border-border-strong',
  'focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  'aria-[invalid=true]:border-destructive',
);
