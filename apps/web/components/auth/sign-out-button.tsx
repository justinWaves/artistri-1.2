'use client';

import { useTransition } from 'react';
import { signOut } from '@/lib/auth/actions';
import { cn } from '@/lib/cn';

interface SignOutButtonProps {
  className?: string;
  children?: React.ReactNode;
}

/**
 * Tiny client wrapper around the signOut server action so we can show a
 * "signing out…" pending state without a page-level form. Use it inside
 * any link-styled trigger; the action handles redirect + revalidation.
 */
export function SignOutButton({ className, children = 'Sign out' }: SignOutButtonProps) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await signOut();
        })
      }
      className={cn(
        'font-mono text-[0.6875rem] uppercase tracking-[0.18em]',
        'text-muted-foreground hover:text-foreground transition-colors duration-200',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm',
        className,
      )}
    >
      {pending ? 'Signing out…' : children}
    </button>
  );
}
