'use server';

import { headers } from 'next/headers';

import { getSupabaseServiceRole } from '@/lib/supabase/server';
import { InviteSubmissionInput } from '@/lib/invite/schema';
import { checkInviteRateLimit } from '@/lib/invite/rate-limit';
import { PRIVACY_VERSION, TERMS_VERSION } from '@/lib/legal/versions';

/**
 * Public early-invite intake action.
 *
 * # Why service-role for inserts
 *
 * The `early_invite_requests` table has RLS enabled with **no**
 * public insert policy on purpose. Anonymous browsers cannot write
 * directly even with the public anon key. Submissions flow through
 * this action, which uses the service-role client. Benefits:
 *
 *   - We can apply server-side spam heuristics (honeypot, length
 *     caps, optional rate limit) before the row ever touches the DB.
 *   - We capture request-side metadata (IP-derived UTM in future,
 *     referrer, source path) without trusting client-side inputs.
 *   - The audit trail in `audit_logs` (when M5 ships) only ever sees
 *     server-actor writes — no anon noise.
 *
 * # Duplicate handling
 *
 * `email_normalized` has a unique index. Repeat submissions UPDATE
 * the existing row's name / phone / account_type / consent / UTM /
 * source / `updated_at` instead of throwing. The user always sees a
 * uniform "you're on the list" success state — duplicates must
 * never produce a publicly distinguishable error (privacy + UX).
 *
 * # Return shape
 *
 * Returns a `useActionState`-friendly state object. We deliberately
 * collapse server errors into a single generic message to avoid
 * leaking infra details. Validation errors echo the first issue so
 * the form can surface a concrete fix.
 */

export interface InviteFormState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  /**
   * Sticky form values so a validation error doesn't blow away
   * what the user typed. Only echoes safe, user-supplied fields.
   */
  values?: {
    name?: string;
    email?: string;
    phone?: string;
    account_type?: string;
    consent_contact?: boolean;
    consent_sms?: boolean;
  };
}

export async function submitInviteRequest(
  _prev: InviteFormState,
  formData: FormData,
): Promise<InviteFormState> {
  // Top-level safety net.
  //
  // Server Actions that *throw* (rather than return) bubble up past
  // `useActionState` and trigger the closest route-segment error
  // boundary — which historically meant the Next.js default
  // "Application error" white screen on production builds. Now that
  // we ship `app/error.tsx` and `app/invite/error.tsx` the user
  // would see a branded fallback, but the right behaviour for an
  // INTAKE form is to keep the visitor inside the form and let them
  // retry. So we wrap the entire action body and collapse any
  // un-anticipated throw (env vars missing, libphonenumber bug,
  // surprise SDK behaviour) into the same generic "try again" state
  // the user already gets for known infra failures.
  //
  // Branded error-boundary fallback remains for the rare path where
  // a render error fires; this catch is the inner ring.
  try {
    return await runSubmitInviteRequest(formData);
  } catch (caught) {
    const err = caught instanceof Error ? caught : new Error(String(caught));
    console.error('[invite] action threw — recovered with generic error', {
      message: err.message,
    });
    return {
      status: 'error',
      message:
        'Something went wrong on our side. Please try again in a moment.',
    };
  }
}

/**
 * Real action body — extracted so the outer entry point can wrap
 * the whole thing in a single safety try/catch. Keeps the
 * happy-path code readable instead of nesting everything one level
 * deeper inside `try { … }`.
 */
async function runSubmitInviteRequest(
  formData: FormData,
): Promise<InviteFormState> {
  // Pull request-side context once, up-front. We need the IP for the
  // rate-limit gate (below) before any further work, including zod
  // parsing — there's no value in spending CPU on a parse that we
  // would refuse anyway. Header reads are cheap; `null` is the
  // graceful no-IP path.
  let referrerHeader: string | null = null;
  let userAgent: string | null = null;
  let ip: string | null = null;
  try {
    const h = await headers();
    referrerHeader = h.get('referer') ?? h.get('referrer') ?? null;
    // Cap UA to a sane upper bound. Real UA strings top out around
    // ~300 chars; 1000 leaves headroom while keeping a malicious
    // header from bloating rows.
    const rawUa = h.get('user-agent');
    userAgent = rawUa && rawUa.length > 0 ? rawUa.slice(0, 1000) : null;
    ip = extractRequestIp(h);
  } catch {
    // headers() may throw outside a request scope (e.g. in tests).
    referrerHeader = null;
    userAgent = null;
    ip = null;
  }

  // Rate-limit gate. Keyed on IP; falls back to a shared `'no-ip'`
  // bucket when the request didn't carry a recognisable forwarded
  // header. The error response is intentionally identical to the
  // generic infra-error copy below so a bot can't distinguish "I am
  // rate-limited" from "the DB is having a bad day".
  const rateKey = ip ?? 'no-ip';
  const rate = checkInviteRateLimit(rateKey);
  if (!rate.ok) {
    console.warn('[invite] rate-limit blocked submission', {
      ip: maskIp(ip),
      retryAfterSeconds: rate.retryAfterSeconds,
    });
    return {
      status: 'error',
      message:
        'Something went wrong on our side. Please try again in a moment.',
    };
  }

  const rawValues = {
    name: (formData.get('name') as string | null) ?? '',
    email: (formData.get('email') as string | null) ?? '',
    phone: (formData.get('phone') as string | null) ?? '',
    account_type: (formData.get('account_type') as string | null) ?? '',
    consent_contact: formData.get('consent_contact') === 'on',
    consent_sms: formData.get('consent_sms') === 'on',
    source: (formData.get('source') as string | null) ?? null,
  };

  const parsed = InviteSubmissionInput.safeParse({
    ...rawValues,
    company: (formData.get('company') as string | null) ?? '',
    source_path: (formData.get('source_path') as string | null) ?? null,
    referrer: (formData.get('referrer') as string | null) ?? null,
    utm_source: (formData.get('utm_source') as string | null) ?? null,
    utm_medium: (formData.get('utm_medium') as string | null) ?? null,
    utm_campaign: (formData.get('utm_campaign') as string | null) ?? null,
    utm_content: (formData.get('utm_content') as string | null) ?? null,
    utm_term: (formData.get('utm_term') as string | null) ?? null,
  });

  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? 'Please review the form.';
    return {
      status: 'error',
      message: first,
      values: rawValues,
    };
  }

  const data = parsed.data;

  // Honeypot tripped — still echo success to avoid signalling. The
  // zod schema now accepts any value here so the bot can't infer
  // the trap from a distinctive error message; the silent success
  // mirrors what a real submission would have returned.
  if (data.company && data.company.length > 0) {
    return { status: 'success' };
  }

  const supabase = getSupabaseServiceRole();

  // SMS consent without a phone number is meaningless — we'd never
  // be able to honor it. Coerce to `false` server-side regardless
  // of what the client posted. (The client UI also hides the
  // checkbox when the phone is empty / invalid, but never trust
  // the client.)
  const consentSms = data.phone ? data.consent_sms : false;

  // Consent timestamps. We stamp `now()` at the moment we observe
  // the boolean as `true`. The DB columns are nullable so a `false`
  // boolean leaves the timestamp NULL — preserving the audit trail
  // that "this user did NOT opt in" rather than collapsing it.
  const submittedAt = new Date().toISOString();

  const rowBase = {
    name: data.name,
    email: data.email,
    email_normalized: data.email,
    phone: data.phone,
    account_type: data.account_type,
    consent_contact: data.consent_contact,
    consent_sms: consentSms,
    source_path: data.source_path ?? null,
    referrer: data.referrer ?? referrerHeader,
    utm_source: data.utm_source ?? null,
    utm_medium: data.utm_medium ?? null,
    utm_campaign: data.utm_campaign ?? null,
    utm_content: data.utm_content ?? null,
    utm_term: data.utm_term ?? null,
  };

  // `source` is the attribution channel (?source=qr, business_card,
  // …). Allowlist-validated upstream — anything unknown lands here
  // as `null` instead of polluting the column with arbitrary strings.
  // Lives in its own object so the retry path can drop it without
  // re-spelling every other field.
  const sourcePart = { source: data.source ?? null };

  // Consent-versioning + audit columns added in migration 0006. Same
  // pattern as `sourcePart` above — kept in their own object so a
  // stale-schema environment can fall back to writing without them
  // (see the retry block below).
  const consentPart = {
    // Only stamp the timestamp when the user actually granted
    // consent. A `false` boolean must leave the timestamp NULL so
    // the audit row still says "this user did not opt in".
    consent_contact_at: data.consent_contact ? submittedAt : null,
    consent_sms_at: consentSms ? submittedAt : null,
    terms_version: TERMS_VERSION,
    privacy_version: PRIVACY_VERSION,
    user_agent: userAgent,
  };

  // IP audit column added in migration 0007. Same fallback pattern
  // as the consent / source columns above so a pre-0007 environment
  // still accepts intake instead of hard-failing.
  const ipPart = { ip };

  const row = { ...rowBase, ...sourcePart, ...consentPart, ...ipPart };

  const upsertOpts = {
    onConflict: 'email_normalized',
    // Don't reset status / converted_at / reviewed_at on repeat
    // submissions — admin work is sticky. The migration's
    // `before update` trigger preserves those columns regardless,
    // but we're explicit here so the intent is obvious.
    ignoreDuplicates: false,
  } as const;

  let { error } = await supabase
    .from('early_invite_requests')
    .upsert(row, upsertOpts);

  // First fallback — drop the `ip` audit column if migration 0007
  // hasn't landed on this environment yet. Keeps intake online
  // through the rollout window without us having to coordinate the
  // code deploy and the DB migration to the second.
  if (error && isMissingIpColumnError(error)) {
    console.warn(
      '[invite] `ip` column missing on `early_invite_requests` — ' +
        'retrying upsert without it. Push migration ' +
        '`0007_early_invite_requests_ip.sql` and reload the ' +
        "PostgREST schema cache (`notify pgrst, 'reload schema';`).",
      { message: error.message, code: error.code, email: maskEmail(data.email) },
    );
    const retry = await supabase
      .from('early_invite_requests')
      .upsert({ ...rowBase, ...sourcePart, ...consentPart }, upsertOpts);
    error = retry.error;
  }

  // Second fallback — drop `consent_*` / `terms_version` / `privacy_version`
  // / `user_agent` if migration 0006 hasn't landed in this environment.
  if (error && isMissingConsentColumnsError(error)) {
    console.warn(
      '[invite] consent-versioning columns missing on `early_invite_requests` — ' +
        'retrying upsert without them. Push migration ' +
        '`0006_early_invite_requests_consent_versioning.sql` and reload ' +
        "the PostgREST schema cache (`notify pgrst, 'reload schema';`).",
      { message: error.message, code: error.code, email: maskEmail(data.email) },
    );
    const retry = await supabase
      .from('early_invite_requests')
      .upsert({ ...rowBase, ...sourcePart }, upsertOpts);
    error = retry.error;
  }

  // Third fallback — drop `source` if migration 0005 also hasn't
  // landed. Keeps the public form working even on a brand-new
  // environment that's only at 0004.
  if (error && isMissingSourceColumnError(error)) {
    console.warn(
      '[invite] `source` column missing on `early_invite_requests` — ' +
        'retrying upsert without it. Push migration ' +
        '`0005_early_invite_requests_source.sql` and reload the ' +
        "PostgREST schema cache (`notify pgrst, 'reload schema';`).",
      { message: error.message, code: error.code, email: maskEmail(data.email) },
    );
    const retry = await supabase
      .from('early_invite_requests')
      .upsert(rowBase, upsertOpts);
    error = retry.error;
  }

  if (error) {
    // Always show the user a positive state — never leak infra
    // failures into a publicly distinguishable error. We log
    // server-side so the team can investigate, but with the email
    // masked so a future log forwarder (Logflare, Axiom, Datadog…)
    // doesn't see PII by default.
    console.error('[invite] upsert failed', {
      message: error.message,
      code: error.code,
      email: maskEmail(data.email),
    });
    return {
      status: 'error',
      message:
        'Something went wrong on our side. Please try again in a moment.',
      values: rawValues,
    };
  }

  return { status: 'success' };
}

/**
 * Mask an email address for log output.
 *
 *   `firstname@example.com` → `f***@example.com`
 *   `a@b.co`                → `*@b.co`
 *   `notanemail`            → `***`
 *
 * Preserves enough signal for an operator to recognise a lead in
 * their own inbox without surfacing the local-part to whatever log
 * sink eventually consumes server output.
 */
function maskEmail(email: string | null | undefined): string {
  if (!email) return '';
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const head = local.charAt(0);
  return `${head}${'*'.repeat(Math.max(1, local.length - 1))}@${domain}`;
}

/**
 * Mask an IP address for log output.
 *
 *   IPv4 `203.0.113.42`            → `203.0.113.x`
 *   IPv6 `2001:db8::1`             → `2001:db8::x`
 *   anything else / `null`         → `'(none)'`
 *
 * Bucket logs still produce useful aggregations (`/24` for IPv4,
 * `/48` for IPv6) without writing the full address into Vercel's
 * log retention. The unmasked IP still lives in the row for the
 * admin audit trail.
 */
function maskIp(ip: string | null): string {
  if (!ip) return '(none)';
  // IPv6 — mask the trailing group(s)
  if (ip.includes(':')) {
    const groups = ip.split(':');
    return [...groups.slice(0, 3), 'x'].join(':');
  }
  // IPv4 — mask the last octet
  const octets = ip.split('.');
  if (octets.length === 4) return [octets[0], octets[1], octets[2], 'x'].join('.');
  return '(masked)';
}

/**
 * Pull the originating request IP from forwarded-for headers.
 *
 * Priority order is set so the most-trusted source wins:
 *
 *   1. `x-vercel-forwarded-for` — set by the Vercel edge after its
 *       own trust validation; always the most reliable single source.
 *   2. `x-real-ip` — set by most reverse proxies as the final
 *       client-facing hop.
 *   3. `x-forwarded-for` — comma-separated chain; the first entry
 *       is the originator. Used last because anyone upstream can
 *       prepend to it, but it's still useful when 1 and 2 are
 *       absent (e.g. local dev behind a tunnel).
 *
 * Returns `null` when no header carries a value — the action falls
 * back to a shared `'no-ip'` rate-limit bucket in that case.
 */
function extractRequestIp(h: Headers): string | null {
  const vci = h.get('x-vercel-forwarded-for');
  if (vci) {
    const first = vci.split(',')[0]?.trim();
    if (first) return first;
  }
  const xri = h.get('x-real-ip');
  if (xri && xri.trim()) return xri.trim();
  const xff = h.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  return null;
}

/**
 * Detect the "column 'source' does not exist" failure mode so we
 * can retry the upsert without that column on stale schemas.
 *
 * Two error shapes can produce this:
 *   - **PostgREST schema cache stale**: code `PGRST204`, message
 *     contains the missing column name.
 *   - **PostgreSQL itself**: code `42703` (`undefined_column`),
 *     same message hint.
 *
 * We match on both code and a column-name hint in the message so
 * we never accidentally swallow an unrelated error.
 */
function isMissingSourceColumnError(error: {
  code?: string | null;
  message?: string | null;
}): boolean {
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();
  const isMissingColumnCode = code === 'PGRST204' || code === '42703';
  const mentionsSource = message.includes("'source'") || message.includes('"source"') || message.includes(' source ');
  return isMissingColumnCode && mentionsSource;
}

/**
 * Detect "column 'consent_contact_at' / 'consent_sms_at' / 'terms_version'
 * / 'privacy_version' / 'user_agent' does not exist" so we can fall
 * back to the pre-migration-0006 row shape.
 *
 * Same matching strategy as {@link isMissingSourceColumnError} — we
 * gate on both the error code (PGRST204 / 42703) and a column-name
 * hint in the message so we never swallow an unrelated failure.
 */
function isMissingConsentColumnsError(error: {
  code?: string | null;
  message?: string | null;
}): boolean {
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();
  const isMissingColumnCode = code === 'PGRST204' || code === '42703';
  const consentColumns = [
    'consent_contact_at',
    'consent_sms_at',
    'terms_version',
    'privacy_version',
    'user_agent',
  ];
  const mentionsConsentColumn = consentColumns.some((col) =>
    message.includes(col),
  );
  return isMissingColumnCode && mentionsConsentColumn;
}

/**
 * Detect "column 'ip' does not exist" so we can fall back to the
 * pre-migration-0007 row shape.
 *
 * Same matching strategy as the consent / source detectors above —
 * code + message hint. The column-name match is stricter here
 * because `ip` is a common substring; we require it as a quoted /
 * boundary-delimited token so a message containing the word
 * "skipped" can't accidentally trip it.
 */
function isMissingIpColumnError(error: {
  code?: string | null;
  message?: string | null;
}): boolean {
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();
  const isMissingColumnCode = code === 'PGRST204' || code === '42703';
  const mentionsIp =
    message.includes("'ip'") ||
    message.includes('"ip"') ||
    message.includes(' ip ') ||
    message.endsWith(' ip');
  return isMissingColumnCode && mentionsIp;
}
