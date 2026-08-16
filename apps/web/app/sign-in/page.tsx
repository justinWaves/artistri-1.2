import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BrandLogo } from '@/components/brand';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { getAuthContext } from '@/lib/auth/session';
import { parseSafeRedirect } from '@/lib/auth/safe-redirect';
import { SignInForm } from './sign-in-form';

export const metadata = { title: 'Sign in' };

interface SignInPageProps {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const { redirect: redirectParam, error: callbackError } = await searchParams;

  // Only honour same-origin paths so an attacker can't use ?redirect= to
  // bounce a freshly-signed-in user off-site. See `lib/auth/safe-redirect`
  // for the exact rules (rejects `//evil.com`, `javascript:`, etc.).
  const safeRedirect = parseSafeRedirect(redirectParam);

  // If they're already signed in, send them straight to the destination.
  const auth = await getAuthContext();
  if (auth.profile_id) {
    redirect(safeRedirect ?? '/');
  }

  return (
    <main data-atmosphere="auth" className="min-h-screen">
      <div className="container-reading py-20">
        <Link
          href="/"
          aria-label="Artistrí home"
          className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <BrandLogo variant="navbar" priority />
        </Link>

        <div className="mt-16 max-w-md animate-reveal">
          <SectionEyebrow className="text-center">Sign in</SectionEyebrow>
          <h1 className="mt-5 font-semibold text-4xl leading-tight tracking-display text-foreground md:text-5xl text-balance">
            Welcome back.
          </h1>
          <p className="mt-6 leading-relaxed text-foreground-soft text-pretty">
            Artistrí is invite-only. Enter your email and we&apos;ll send you a
            one-time sign-in link.
          </p>

          {callbackError ? (
            <div
              role="alert"
              className="mt-8 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm leading-relaxed text-destructive"
            >
              {callbackError}
            </div>
          ) : null}

          <SignInForm redirectTo={safeRedirect} />

          <p className="mt-12 text-sm text-muted-foreground">
            Have a password?{' '}
            <Link
              href={
                safeRedirect
                  ? `/?redirect=${encodeURIComponent(safeRedirect)}`
                  : '/'
              }
              className="text-foreground underline-offset-4 hover:underline"
            >
              Use email + password →
            </Link>
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            Are you a creator?{' '}
            <Link
              href="/apply"
              className="text-foreground underline-offset-4 hover:underline"
            >
              Apply for an invite.
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
