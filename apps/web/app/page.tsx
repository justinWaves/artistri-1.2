import { redirect } from 'next/navigation';
import { AuthGateway } from '@/components/landing';
import { getAuthContext } from '@/lib/auth/session';
import { parseSafeRedirect } from '@/lib/auth/safe-redirect';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Artistrí — premium digital worlds for working artists',
  description:
    'Sign in, create a collector account, or apply as a creator or venue.',
};

interface RootPageProps {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}

/**
 * Root route — the auth-first gateway.
 *
 * This page sits OUTSIDE the (marketing), (public), and (legal)
 * route groups so it doesn't pick up the SiteHeader chrome. It is a
 * true app entry: small wordmark in the corner, login form on the
 * left, cinematic brand panel on the right. The canonical
 * `PublicFooter` is mounted by `<AuthGateway>` itself.
 *
 * Routing rules:
 *   - Already signed in?  → bounce to safeRedirect ?? /app/discover.
 *   - Otherwise           → render the gateway, threading ?redirect= and
 *                           ?error= through to the form / panel.
 *
 * The marketing tour ("what is Artistrí") moved to /welcome.
 */
export default async function RootPage({ searchParams }: RootPageProps) {
  const { redirect: redirectParam, error: callbackError } = await searchParams;

  // Same-origin guard: don't honour ?redirect=//evil.example.com or any
  // absolute URL. Mirrors the guard on /sign-in.
  const safeRedirect = parseSafeRedirect(redirectParam);

  // If they're already signed in, send them to the destination they
  // were headed for, or to the product surface.
  const auth = await getAuthContext();
  if (auth.profile_id) {
    redirect(safeRedirect ?? '/app/discover');
  }

  return (
    <AuthGateway redirectTo={safeRedirect} callbackError={callbackError} />
  );
}
