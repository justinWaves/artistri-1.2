import { NextResponse, type NextRequest } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase/server';
import { appendFlash, FLASH_KEYS } from '@/lib/auth/flash';
import { parseSafeRedirect } from '@/lib/auth/safe-redirect';

/**
 * Magic-link callback.
 *
 * Supabase sends users back here with `?code=…` after they click the
 * email link. We exchange that code for a session (which sets the
 * sb-access-token / sb-refresh-token cookies via getSupabaseServer's
 * cookie adapter) and then redirect to the original destination.
 *
 * If the link is malformed or the exchange fails, we bounce back to
 * /sign-in with a human-readable error so the user can try again.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get('code');
  const errorDescription = url.searchParams.get('error_description');

  // Same-origin guard — see `lib/auth/safe-redirect`. Falls back to the
  // root gateway so the magic link is never weaponised as an open redirect.
  const safeRedirect = parseSafeRedirect(url.searchParams.get('redirect')) ?? '/';

  if (errorDescription) {
    return redirectToSignIn(request, errorDescription, safeRedirect);
  }
  if (!code) {
    return redirectToSignIn(
      request,
      'Sign-in link is missing its code. Try requesting a new one.',
      safeRedirect,
    );
  }

  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return redirectToSignIn(request, error.message, safeRedirect);
  }

  // Flash key consumed by `<FlashToasts />` on the destination page —
  // gives the user the same "Signed in" confirmation they get on the
  // password sign-in path. See `lib/auth/flash.ts`.
  const targetWithFlash = appendFlash(safeRedirect, FLASH_KEYS.signedIn);
  return NextResponse.redirect(new URL(targetWithFlash, url.origin));
}

function redirectToSignIn(
  request: NextRequest,
  message: string,
  redirectTarget: string,
): NextResponse {
  const signInUrl = new URL('/sign-in', request.nextUrl.origin);
  signInUrl.searchParams.set('error', message);
  if (redirectTarget && redirectTarget !== '/') {
    signInUrl.searchParams.set('redirect', redirectTarget);
  }
  return NextResponse.redirect(signInUrl);
}
