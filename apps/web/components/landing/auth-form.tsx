'use client';

import Link from 'next/link';
import { useActionState, useEffect, useId, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import {
  signInWithPassword,
  type PasswordSignInState,
} from '@/lib/auth/actions';

interface AuthFormProps {
  /** Same-origin path to send the user to after a successful sign-in. */
  redirectTo?: string;
}

const initialState: PasswordSignInState = { status: 'idle' };

/**
 * The login form, refined.
 *
 * IA: this is the *only* primary action on the left panel. Account
 * creation, creator application, and venue application live in the
 * brand panel as pathway cards — they don't compete with sign-in.
 *
 * The single secondary action here is "Forgot password?", placed
 * inline with the password label (right-aligned). It points at
 * /forgot-password, which transparently routes the user to the
 * magic-link flow until a real reset flow ships.
 */
export function AuthForm({ redirectTo }: AuthFormProps) {
  const [state, formAction, pending] = useActionState(
    signInWithPassword,
    initialState,
  );
  const [showPassword, setShowPassword] = useState(false);
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  // Surface server errors as a global toast in addition to the
  // inline message under the form. The ref-gate ensures the effect
  // only fires when the action returns a NEW state object (one
  // toast per real submission), not on every parent re-render —
  // and it survives React strict-mode's dev double-render too.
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
      <input type="hidden" name="redirect" value={redirectTo ?? ''} />

      <div className="space-y-2">
        <Label htmlFor={emailId}>Email</Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue={state.email}
          aria-invalid={showError ? true : undefined}
          aria-describedby={showError ? errorId : undefined}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor={passwordId}>Password</Label>
          <Link
            href={
              redirectTo
                ? `/forgot-password?redirect=${encodeURIComponent(redirectTo)}`
                : '/forgot-password'
            }
            className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:underline"
          >
            Forgot?
          </Link>
        </div>
        {/*
          Password reveal toggle. The button lives inside the input's
          padding box (`pr-12` reserves the space so typed characters
          never run under the icon) and uses a soft, color-only focus
          state so it doesn't compete with the input's brand-red glow.
        */}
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
            // Keep input focus across the toggle so the caret stays
            // put. preventDefault on mousedown is the canonical fix
            // (do NOT prevent pointerdown — that swallows the click
            // event in some browsers).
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

      {/*
        Primary sign-in CTA — canonical Ember Coral.
        Migrated from the legacy `--brand-red` token to the
        Milestone-3-locked `--ember` system. `text-ember-foreground`
        is a theme-aware token (ivory in light, near-black in dark)
        so contrast stays correct across modes.
      */}
      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={pending}
        className="cta-sheen mt-3 h-12 w-full bg-ember text-ember-foreground shadow-glow-ember hover:bg-ember/90 active:translate-y-[1px]"
      >
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
