'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase/server';
import { getDashboardActor, resolvePostSignInRedirect } from '@/lib/auth/dashboard';
import { appendFlash, FLASH_KEYS } from '@/lib/auth/flash';
import { parseSafeRedirect } from '@/lib/auth/safe-redirect';
import { checkAuthRateLimit } from '@/lib/auth/rate-limit';
import { extractRequestIp, maskIp } from '@/lib/http/request-ip';

/**
 * Best-effort request IP for rate limiting. `headers()` can throw outside a
 * request scope (e.g. unit tests); fall back to a shared bucket then.
 */
async function safeRequestIp(): Promise<string | null> {
  try {
    return extractRequestIp(await headers());
  } catch {
    return null;
  }
}

/**
 * Auth server actions.
 *
 * These run on the server, mutate Supabase auth cookies, and use Next's
 * `revalidatePath` / `redirect` for navigation. Treat them as the source
 * of truth — the client form is purely presentational.
 */

const SignInInput = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  // Treat empty / missing values as "no redirect" rather than a validation
  // failure — the hidden input always serialises as "" when the page didn't
  // receive a ?redirect= query param.
  //
  // SECURITY: We use `parseSafeRedirect()` (single source of truth for
  // safe-internal-redirect rules) instead of a bare `startsWith('/')`
  // check. This rejects protocol-relative `//evil.com`, javascript:,
  // and overlong inputs even when an attacker bypasses the page-level
  // sanitiser by POSTing directly to this server action.
  redirect: z.preprocess(
    (value) => parseSafeRedirect(value),
    z.string().optional(),
  ),
});

export interface SignInState {
  status: 'idle' | 'sent' | 'error';
  message?: string;
  email?: string;
}

/**
 * Sends a Supabase magic link to the supplied email. The email links back
 * to /auth/callback?redirect=…, which exchanges the code for a session.
 *
 * This action returns a state object instead of redirecting so the form
 * can show an inline "check your inbox" treatment.
 */
export async function signInWithMagicLink(
  _prev: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const parsed = SignInInput.safeParse({
    email: formData.get('email'),
    redirect: formData.get('redirect') ?? undefined,
  });
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? 'Invalid input.';
    return { status: 'error', message: first };
  }
  const { email, redirect: redirectTo } = parsed.data;

  // Per-IP throttle: each magic-link send triggers an outbound email, so cap
  // abuse (email bombing / send-cost) at our edge before hitting Supabase.
  const magicLinkIp = await safeRequestIp();
  const magicLinkLimit = checkAuthRateLimit(magicLinkIp ?? 'no-ip', 'magic_link');
  if (!magicLinkLimit.ok) {
    console.warn('[auth] magic-link rate-limit blocked', { ip: maskIp(magicLinkIp) });
    return {
      status: 'error',
      message: 'Too many attempts. Please try again in a few minutes.',
      email,
    };
  }

  const supabase = await getSupabaseServer();

  // Build an absolute callback URL. Prefer NEXT_PUBLIC_APP_URL so the
  // host matches Supabase's allowed redirect list in every environment;
  // fall back to the request's origin for local dev convenience.
  const requestHeaders = await headers();
  const origin =
    process.env.NEXT_PUBLIC_APP_URL ??
    requestHeaders.get('origin') ??
    `https://${requestHeaders.get('host') ?? 'localhost:3000'}`;

  const callback = new URL('/auth/callback', origin);
  if (redirectTo) callback.searchParams.set('redirect', redirectTo);

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: callback.toString(),
      // Allow new accounts so first-time visitors can sign in. The
      // handle_new_user() Postgres trigger provisions their profile row.
      shouldCreateUser: true,
    },
  });
  if (error) {
    return { status: 'error', message: error.message, email };
  }
  return { status: 'sent', email };
}

/* -------------------------------------------------------------------------- */
/* Password sign-in                                                           */
/* -------------------------------------------------------------------------- */

const PasswordSignInInput = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z
    .string()
    .min(1, 'Enter your password.')
    .max(200, 'Password is too long.'),
  // Same hardening as `SignInInput.redirect` above — see notes there.
  redirect: z.preprocess(
    (value) => parseSafeRedirect(value),
    z.string().optional(),
  ),
});

export interface PasswordSignInState {
  status: 'idle' | 'error';
  message?: string;
  /** Sticky email so the field repopulates on validation error. */
  email?: string;
}

/**
 * Sign in with email + password. Used by the root auth gateway.
 *
 * Returns a state object on validation/credential error so the form can
 * render an inline message, otherwise calls `redirect()` (which throws)
 * and never returns. The default destination is `/app/discover`; an
 * explicit same-origin `redirect` form value overrides it.
 *
 * NOTE: Passwords must already be set on the Supabase user. New visitors
 * who haven't set one yet should fall back to the magic-link path; the
 * gateway exposes that as a "no password yet?" link. We don't auto-fall
 * back here because silent fallback would obscure typo'd passwords.
 */
export async function signInWithPassword(
  _prev: PasswordSignInState,
  formData: FormData,
): Promise<PasswordSignInState> {
  const parsed = PasswordSignInInput.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    redirect: formData.get('redirect') ?? undefined,
  });
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? 'Invalid input.';
    const echoEmail = (formData.get('email') as string | null) ?? undefined;
    return { status: 'error', message: first, email: echoEmail ?? undefined };
  }
  const { email, password, redirect: redirectTo } = parsed.data;

  // Per-(IP + email) throttle against credential stuffing: keyed on both so a
  // single IP can't grind many accounts, and one account isn't locked out by
  // an unrelated IP. On excess, fail with a generic message.
  const passwordIp = await safeRequestIp();
  const passwordLimit = checkAuthRateLimit(`${passwordIp ?? 'no-ip'}|${email}`, 'password');
  if (!passwordLimit.ok) {
    console.warn('[auth] password rate-limit blocked', { ip: maskIp(passwordIp) });
    return {
      status: 'error',
      message: 'Too many attempts. Please wait a few minutes and try again.',
      email,
    };
  }

  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Supabase returns "Invalid login credentials" for both wrong
    // password and unknown email. We surface that verbatim — it's the
    // standard auth ambiguity that prevents user enumeration.
    return { status: 'error', message: error.message, email };
  }

  // Drop any cached server data tied to the previous session shape, then
  // navigate. revalidatePath must run before redirect (redirect throws).
  revalidatePath('/', 'layout');

  // Role-aware destination: admins land on /admin, every product
  // role lands on /app/discover (the Channel, inside the App Shell).
  // An explicit `?redirect=` always wins so deep-links survive
  // sign-in.
  //
  // The `?signedIn=1` flash is consumed by `<FlashToasts />` in the
  // root layout, which fires the success toast on the destination
  // page (server `redirect()` would otherwise unmount Sonner before
  // the toast renders). See `lib/auth/flash.ts`.
  const actor = await getDashboardActor();
  const target = resolvePostSignInRedirect(actor, redirectTo);
  redirect(appendFlash(target, FLASH_KEYS.signedIn));
}

/* -------------------------------------------------------------------------- */
/* Sign out                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Signs the user out and redirects them to the homepage. Safe to call
 * from a Server Action button anywhere in the UI.
 */
export async function signOut(): Promise<void> {
  const supabase = await getSupabaseServer();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  // `?signedOut=1` is consumed by `<FlashToasts />` on the homepage.
  redirect(appendFlash('/', FLASH_KEYS.signedOut));
}
