import { NextResponse, type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@artistri/db';

/**
 * Artistrí middleware.
 *
 * Two responsibilities:
 *
 * 1. Refresh the Supabase session on every request. The @supabase/ssr
 *    cookie adapter rotates access/refresh tokens automatically when we
 *    call `auth.getUser()`; we just need to give it cookies on the
 *    request and let it write any updates to the response.
 *
 * 2. Gate the auth-required route trees (/admin, /creator, /api/media)
 *    behind a real session. Role enforcement still happens in each
 *    layout via `getAuthContext()` + `canAccessAdmin()`/`CREATOR_ROLES`,
 *    backed by Postgres RLS — middleware just keeps anonymous traffic
 *    out so we don't render protected shells uselessly.
 */
export async function middleware(request: NextRequest) {
  // The Next docs require us to thread `response` through the cookie
  // adapter so refreshed cookies actually reach the browser. We start
  // with a pass-through response and let the adapter mutate it.
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If Supabase isn't configured (early local dev), fall back to a
  // permissive pass-through so the marketing site still renders.
  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerSupabaseClient({
    getAll: () =>
      request.cookies.getAll().map(({ name, value }) => ({ name, value })),
    setAll: (cookies) => {
      // Mutate both the request (so downstream reads see the new value)
      // and the response (so the browser persists the rotated cookie).
      for (const { name, value } of cookies) {
        request.cookies.set(name, value);
      }
      response = NextResponse.next({ request: { headers: request.headers } });
      for (const { name, value, options } of cookies) {
        response.cookies.set({ name, value, ...(options ?? {}) });
      }
    },
  });

  // Critical: do not skip this call. It triggers the cookie refresh
  // path inside @supabase/ssr.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // The admin sign-in page is itself a public surface — never gate
  // it (we'd cause a redirect loop). Everything else under /admin
  // and /admin/* requires a session.
  const isAdminSignIn = pathname === '/admin/sign-in';

  // Only gate the protected route trees. `/app/*` is now a public
  // "coming soon" fallback (the dashboard it used to gate was
  // retired) — nothing to protect there. Legacy `/creator/*`
  // redirects are handled in next.config.
  const isProtectedAdmin =
    !isAdminSignIn &&
    (pathname === '/admin' || pathname.startsWith('/admin/'));

  const isProtected =
    isProtectedAdmin || pathname.startsWith('/api/media');

  if (isProtected && !user) {
    // Two gateways:
    //   - Admin paths bounce to /admin/sign-in (back-of-house entry).
    //   - Everything else bounces to / (consumer gateway).
    // Both honour `?redirect=` so deep-links survive sign-in.
    const url = request.nextUrl.clone();
    url.pathname = isProtectedAdmin ? '/admin/sign-in' : '/';
    const dest = `${pathname}${request.nextUrl.search}`;
    url.searchParams.set('redirect', dest);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     *  - _next/static, _next/image
     *  - public marketing assets (favicon, robots, sitemap, brand)
     *  - the auth callback route, which must not be redirected
     */
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|brand/|auth/callback).*)',
  ],
};
