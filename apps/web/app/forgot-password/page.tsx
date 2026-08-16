import Link from 'next/link';
import { BrandLogo } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';

export const metadata = {
  title: 'Forgot password',
  description:
    'Get a one-time magic link to sign back in — no password reset required.',
};

/**
 * Forgot-password landing.
 *
 * We don't ship a "reset password" flow yet. Instead we redirect users
 * to the magic-link surface, which signs them in regardless of whether
 * they ever set a password. That's the simplest honest path while
 * password support is still rolling out.
 *
 * TODO(auth): When we ship a real reset flow, replace this with the
 * Supabase `resetPasswordForEmail` form + a /reset-password landing
 * page that completes via `updateUser({ password })`.
 */
export default function ForgotPasswordPage() {
  return (
    <main data-atmosphere="auth" className="min-h-[100svh]">
      <div className="container-reading py-16 md:py-24">
        <Link
          href="/"
          aria-label="Artistrí home"
          className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <BrandLogo variant="navbar" priority />
        </Link>

        <section className="mt-16 max-w-xl animate-reveal">
          <SectionEyebrow>Sign-in help</SectionEyebrow>
          <h1 className="display-title mt-5 text-4xl md:text-5xl">
            Get a magic link instead.
          </h1>

          <p className="mt-8 text-lg leading-relaxed text-foreground-soft text-pretty">
            Forget the password — we&apos;ll email you a one-time sign-in link.
            It signs you straight in, even if you never set one. The reset
            flow is coming with the next collector release.
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Button asChild variant="primary" size="md">
              <Link href="/sign-in">Email me a magic link</Link>
            </Button>
            <Button asChild variant="ghost" size="md">
              <Link href="/">Back to log in</Link>
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
