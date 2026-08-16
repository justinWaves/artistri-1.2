'use client';

import { useActionState, useEffect, useId, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import {
  signInWithPassword,
  type PasswordSignInState,
} from '@/lib/auth/actions';

interface AdminSignInFormProps {
  /** Same-origin path to send the user to after a successful sign-in. */
  redirectTo?: string;
}

const initialState: PasswordSignInState = { status: 'idle' };

/**
 * Admin sign-in form.
 *
 * Wraps the same `signInWithPassword` server action used by the
 * consumer gateway (`/`), so the role-aware redirect logic in
 * `resolvePostSignInRedirect()` still routes admin / super_admin
 * users to `/admin` after sign-in. A non-admin who slips into this
 * surface still authenticates successfully — they just land on
 * `/discover` (or the `?redirect=` target if same-origin and they
 * have permission).
 *
 * Visually compact compared to the consumer `<AuthForm>`. The
 * "Forgot password?" affordance is intentionally omitted at this
 * stage — admin password resets go through engineering until a
 * real reset flow ships in M5.
 */
export function AdminSignInForm({ redirectTo }: AdminSignInFormProps) {
  const [state, formAction, pending] = useActionState(
    signInWithPassword,
    initialState,
  );
  const [showPassword, setShowPassword] = useState(false);
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  // Mirror inline errors as a global toast — the inline message
  // stays for screen-reader linearity (aria-describedby), the
  // toast surfaces the failure prominently above the form.
  const lastStateRef = useRef(state);
  useEffect(() => {
    if (state === lastStateRef.current) return;
    lastStateRef.current = state;
    if (state.status === 'error' && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  const showError = state.status === 'error' && Boolean(state.message);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input
        type="hidden"
        name="redirect"
        value={redirectTo ?? '/admin'}
      />

      <div className="space-y-2">
        <Label htmlFor={emailId}>Email</Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@artistriapp.com"
          defaultValue={state.email}
          aria-invalid={showError ? true : undefined}
          aria-describedby={showError ? errorId : undefined}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={passwordId}>Password</Label>
        <div className="relative">
          <Input
            id={passwordId}
            name="password"
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="current-password"
            className="pr-12"
            aria-invalid={showError ? true : undefined}
            aria-describedby={showError ? errorId : undefined}
          />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            aria-controls={passwordId}
            className="absolute inset-y-0 right-0 z-20 flex w-12 cursor-pointer items-center justify-center rounded-r-md text-muted-foreground transition-colors duration-200 ease-editorial hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
          >
            {showPassword ? (
              <EyeOff size={18} strokeWidth={1.5} aria-hidden />
            ) : (
              <Eye size={18} strokeWidth={1.5} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {showError ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={pending}
        className="mt-3 h-12 w-full bg-foreground text-background hover:bg-foreground-soft"
      >
        {pending ? 'Signing in…' : 'Sign in to admin'}
      </Button>
    </form>
  );
}
