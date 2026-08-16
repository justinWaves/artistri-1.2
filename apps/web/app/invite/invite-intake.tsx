'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useActionState } from 'react';
import { ArrowUpRight, Check, Loader2, Share2 } from 'lucide-react';

import { BrandLogo } from '@/components/brand';
import { toast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { ACCOUNT_TYPES, type InviteSource } from '@/lib/invite/schema';
import {
  formatInvitePhoneInput,
  INVITE_PHONE_ERROR,
  nextInvitePhoneDisplay,
  validateInvitePhone,
} from '@/lib/invite/phone';
import type { AccountType } from '@artistri/product-types';

import { submitInviteRequest, type InviteFormState } from './actions';

interface InviteIntakeProps {
  /**
   * Account type preselected from `?role=` (or the legacy
   * `?accountType=`). `null` means no preselection — the form
   * gates submit until the user makes a choice.
   */
  defaultAccountType: AccountType | null;
  /** Validated `?source=` attribution to persist alongside the row. */
  source: InviteSource | null;
}

const INITIAL_STATE: InviteFormState = { status: 'idle' };

/**
 * Per-role copy that lives **inside** the card:
 *   - `label` is the bold title at the top of the card.
 *   - `micro` is a single muted line — a short, premium-CTA verb
 *             phrase. Kept to two or three words so the card stays
 *             compact even on a narrow mobile column.
 *
 * The mono-caps verb (Collect / Release / Shape / Host) that used
 * to live between the two lines was removed in this refinement
 * pass — it was reading as form noise rather than premium choice
 * architecture. The accent now lives in the selected state's
 * border / glow / top-edge bar instead of in a static label.
 */
const ACCOUNT_TYPE_LABELS: Record<
  AccountType,
  { label: string; micro: string }
> = {
  collector: { label: 'Collector', micro: 'Save original work' },
  creator: { label: 'Creator', micro: 'Release with story' },
  curator: { label: 'Curator', micro: 'Shape culture' },
  venue: { label: 'Venue', micro: 'Host gatherings' },
};

/**
 * Per-role accent class bundle.
 *
 * Mirrors the canonical mapping in
 * `components/signup/signup-modes.ts` — the design system's single
 * source of truth for how each account type is coloured across the
 * product:
 *
 *   collector → ember       (warm action accent)
 *   creator   → violet      (creative / discovery)
 *   curator   → mint        (curation / signal)
 *   venue     → brand-rose  (hospitality / space)
 *
 * Inlined here as static class strings because Tailwind's JIT
 * requires literals — and to keep the invite intake free of a
 * cross-route import on the signup module.
 *
 * Bundle anatomy:
 *   - `border` / `bg` / `glow` paint the selected state — accent
 *     border, a faint accent wash, and a soft glow ring that does
 *     the "subtle glow" work the spec calls for without making the
 *     card feel like a toast.
 *   - `bar`   is the 2px top-edge accent strip that snaps in when
 *             the card is selected — the "tiny top/edge accent"
 *             that signals premium-CTA-selector posture.
 *   - `ring`  is the focus ring used for keyboard a11y; matches the
 *             role's accent so keyboard users see the same colour
 *             story they will see on selection.
 */
/**
 * IMPORTANT — keep opacities IDENTICAL across all four roles.
 *
 * Earlier passes hand-tuned each role's wash opacity (`/8 /12 /14`)
 * trying to compensate for perceptual differences between hues.
 * That backfired in dark mode: the Venue card's interior read as
 * almost-untinted while the Collector's read warm and bright, even
 * though Venue's number was *higher* — the perceptual delta plus
 * the opacity mismatch compounded into a visible inconsistency.
 *
 * Now every role uses the same `/10 dark:/15` formula via explicit
 * `hsl(var(--…)/<alpha>)` arbitrary classes (bypassing any
 * concerns about which numeric opacities Tailwind's named scale
 * includes by default). The only thing that varies between roles
 * is the colour token itself — so each card carries its own
 * identity through hue, but the *amount* of wash is consistent.
 */
const ROLE_ACTIVE_CLASS: Record<
  AccountType,
  { border: string; bg: string; glow: string; bar: string; ring: string }
> = {
  collector: {
    border: 'border-ember/55',
    bg: 'bg-[hsl(var(--ember)/0.10)] dark:bg-[hsl(var(--ember)/0.15)]',
    glow: 'shadow-[0_0_0_1px_hsl(var(--ember)/0.20),0_8px_24px_-12px_hsl(var(--ember)/0.45)]',
    bar: 'bg-ember',
    ring: 'focus-visible:ring-ember/55',
  },
  creator: {
    border: 'border-violet/55',
    bg: 'bg-[hsl(var(--violet)/0.10)] dark:bg-[hsl(var(--violet)/0.15)]',
    glow: 'shadow-[0_0_0_1px_hsl(var(--violet)/0.20),0_8px_24px_-12px_hsl(var(--violet)/0.45)]',
    bar: 'bg-violet',
    ring: 'focus-visible:ring-violet/55',
  },
  curator: {
    border: 'border-mint/55',
    bg: 'bg-[hsl(var(--mint)/0.10)] dark:bg-[hsl(var(--mint)/0.15)]',
    glow: 'shadow-[0_0_0_1px_hsl(var(--mint)/0.20),0_8px_24px_-12px_hsl(var(--mint)/0.45)]',
    bar: 'bg-mint',
    ring: 'focus-visible:ring-mint/55',
  },
  venue: {
    border: 'border-brand-rose/55',
    bg: 'bg-[hsl(var(--brand-rose)/0.10)] dark:bg-[hsl(var(--brand-rose)/0.15)]',
    glow: 'shadow-[0_0_0_1px_hsl(var(--brand-rose)/0.20),0_8px_24px_-12px_hsl(var(--brand-rose)/0.45)]',
    bar: 'bg-brand-rose',
    ring: 'focus-visible:ring-brand-rose/55',
  },
};

/**
 * Premium private-beta invite intake — the entire interactive surface.
 *
 * # Why one client component owns both states
 *
 * `useActionState` returns a `[state, action, pending]` tuple
 * scoped to a single client tree. Splitting form + success across
 * two components would either require lifting state to a parent
 * client component (same shape, more files) or wiring server
 * navigation between them (loses the in-place success animation).
 * One component, two render branches, keyed off `state.status`.
 *
 * # Anatomy — form
 *
 *   ┌──────────────────────────────────────────┐
 *   │  CHOOSE YOUR PATH                        │
 *   │  [Collector ][Creator  ][Curator ][Venue]│
 *   │  [Save…     ][Release…][Shape…][Host…]   │
 *   │                                          │
 *   │  YOUR NAME / EMAIL / PHONE (opt)         │
 *   │     ↳ inline phone error after blur      │
 *   │     ↳ SMS consent revealed when phone    │
 *   │       is non-empty                       │
 *   │                                          │
 *   │  [x] Contact consent (req)               │
 *   │                                          │
 *   │  [ Request an invite ↗ ]                 │
 *   │  Footer microcopy + legal links          │
 *   └──────────────────────────────────────────┘
 *
 * # Phone posture (live formatting + lazy errors)
 *
 *   - Every keystroke runs through `formatInvitePhoneInput()` so the
 *     visible value is always pretty (`(555) 555-5555` /
 *     `+1 555 555 5555`). The displayed string is component-state
 *     only; the server normalises to E.164 before persisting.
 *   - Validation runs on every keystroke for live UX hooks (SMS
 *     reveal, submit-disabled), but the inline error message
 *     surfaces ONLY after the field has been blurred or the user
 *     attempted to submit. Typing-mid-error feels punitive; we
 *     wait until they signal they are "done" with the field.
 *
 * # SMS consent posture
 *
 *   - Hidden entirely when phone is empty. Reveals when the user
 *     starts typing.
 *   - When the in-progress phone is invalid, the SMS row shows
 *     **disabled** with calm helper copy — preserving the
 *     affordance so the user knows it'll appear once the number
 *     is valid.
 *   - When the phone is valid, the SMS row enables.
 *   - Server forces `consent_sms = false` when `phone` is null,
 *     regardless of what the client posts (defence in depth).
 *   - SMS consent is *never required* to submit. A valid phone
 *     plus blank SMS consent simply means we won't text them —
 *     the safest legal posture for opt-in lists.
 */
export function InviteIntake({ defaultAccountType, source }: InviteIntakeProps) {
  const [state, formAction, isPending] = useActionState(
    submitInviteRequest,
    INITIAL_STATE,
  );

  // Surface server errors as a toast in addition to the inline banner.
  // The inline alert keeps a11y / context tight to the form; the toast
  // ensures failures aren't missed when the error renders below the
  // fold (common on mobile after the user just scrolled to submit).
  // Success has its own full-screen `<InviteSuccess>` card below, so
  // a success toast would compete with it — skip on purpose.
  useToastOnInviteError(state);

  if (state.status === 'success') {
    return <InviteSuccess />;
  }

  return (
    <InviteForm
      defaultAccountType={defaultAccountType}
      source={source}
      state={state}
      formAction={formAction}
      isPending={isPending}
    />
  );
}

/**
 * Mirror an `InviteFormState` error transition as a global toast.
 *
 * Ref-gated against the previous state object so the toast fires
 * exactly once per server-action attempt — strict-mode safe in dev,
 * idempotent across parent re-renders in prod. Identical pattern to
 * `useToastOnSettingsResult` in `apps/web/app/(admin)/admin/settings`.
 */
function useToastOnInviteError(state: InviteFormState) {
  const lastRef = useRef(state);
  useEffect(() => {
    if (state === lastRef.current) return;
    lastRef.current = state;
    if (state.status === 'error') {
      toast.error(state.message ?? 'Could not send your request.');
    }
  }, [state]);
}

/* -------------------- Form -------------------- */

interface InviteFormProps {
  defaultAccountType: AccountType | null;
  source: InviteSource | null;
  state: InviteFormState;
  formAction: (formData: FormData) => void;
  isPending: boolean;
}

/**
 * Lightweight email validator used purely to enable/disable the
 * submit button. The server does the real validation via zod —
 * we never block submission for nuanced cases here.
 */
function looksLikeEmail(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  // Cheap RFC-ish check. Rejects obvious typos (no `@`, no domain
  // dot) without trying to be a full RFC 5322 implementation.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function InviteForm({
  defaultAccountType,
  source,
  state,
  formAction,
  isPending,
}: InviteFormProps) {
  const sticky = state.values;
  const errorMessage = state.status === 'error' ? state.message : undefined;

  // `null` here means "no preselection" — `defaultAccountType` is
  // null when the URL didn't carry a `?role=…` and the user hasn't
  // chosen yet. We persist the sticky echo on validation errors so a
  // user who picked Collector but submitted a typo'd email keeps
  // their selection.
  const [accountType, setAccountType] = useState<AccountType | null>(
    (sticky?.account_type as AccountType | undefined) ?? defaultAccountType,
  );

  // Controlled fields — we need live access to drive SMS reveal,
  // submit-disabled, and phone formatting. Defaults rehydrate from
  // the sticky echo when the server returned a validation error.
  const [name, setName] = useState<string>(sticky?.name ?? '');
  const [email, setEmail] = useState<string>(sticky?.email ?? '');
  // Phone display value (formatted). The form posts this string;
  // the server runs it through libphonenumber-js to derive E.164.
  const [phoneDisplay, setPhoneDisplay] = useState<string>(
    sticky?.phone ? formatInvitePhoneInput(sticky.phone) : '',
  );
  const [phoneTouched, setPhoneTouched] = useState<boolean>(false);
  const [submitAttempted, setSubmitAttempted] = useState<boolean>(false);

  const [consentContact, setConsentContact] = useState<boolean>(
    sticky?.consent_contact ?? false,
  );
  const [consentSms, setConsentSms] = useState<boolean>(
    sticky?.consent_sms ?? false,
  );

  const phoneValidity = useMemo(
    () => validateInvitePhone(phoneDisplay),
    [phoneDisplay],
  );

  // SMS consent gates: only meaningful when phone is valid.
  // Reset checkbox to false whenever phone leaves the valid state
  // so a user who clears their number doesn't ship a stale opt-in.
  useEffect(() => {
    if (phoneValidity !== 'valid' && consentSms) {
      setConsentSms(false);
    }
  }, [phoneValidity, consentSms]);

  const showPhoneError =
    phoneValidity === 'invalid' && (phoneTouched || submitAttempted);

  const requiredOk =
    accountType !== null &&
    Boolean(name.trim()) &&
    looksLikeEmail(email) &&
    consentContact &&
    phoneValidity !== 'invalid';

  // Capture page context once on mount so the server can persist
  // source path / referrer / utm without trusting the user.
  const [pageContext, setPageContext] = useState<{
    sourcePath: string;
    referrer: string;
    utm: Partial<Record<'source' | 'medium' | 'campaign' | 'content' | 'term', string>>;
  }>({ sourcePath: '', referrer: '', utm: {} });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const utm: Record<string, string> = {};
    for (const key of ['source', 'medium', 'campaign', 'content', 'term'] as const) {
      const v = url.searchParams.get(`utm_${key}`);
      if (v) utm[key] = v;
    }
    setPageContext({
      sourcePath: window.location.pathname,
      referrer: document.referrer ?? '',
      utm,
    });
  }, []);

  // Re-sync default account type if the parent navigates
  // (e.g. SPA prefetch from another role-specific page).
  useEffect(() => {
    if (!sticky?.account_type) {
      setAccountType(defaultAccountType);
    }
  }, [defaultAccountType, sticky?.account_type]);

  const consentFieldId = useId();
  const smsFieldId = useId();
  const phoneFieldId = useId();
  const phoneErrorId = useId();
  const smsHelperId = useId();

  return (
    <form
      action={formAction}
      className="space-y-4 sm:space-y-6"
      noValidate
      onSubmit={() => setSubmitAttempted(true)}
    >
      {/* Honeypot — visually hidden, off-screen, untabbable. */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-[-9999px] top-[-9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="invite-company">Company (do not fill)</label>
        <input
          id="invite-company"
          name="company"
          type="text"
          autoComplete="off"
          tabIndex={-1}
          defaultValue=""
        />
      </div>

      {/* Hidden context inputs — populated after mount, but the form
          submits valid even if JS hasn't yet run. `source` is the
          server-validated attribution channel from the URL. */}
      <input type="hidden" name="source" value={source ?? ''} />
      <input type="hidden" name="source_path" value={pageContext.sourcePath} />
      <input type="hidden" name="referrer" value={pageContext.referrer} />
      <input type="hidden" name="utm_source" value={pageContext.utm.source ?? ''} />
      <input type="hidden" name="utm_medium" value={pageContext.utm.medium ?? ''} />
      <input type="hidden" name="utm_campaign" value={pageContext.utm.campaign ?? ''} />
      <input type="hidden" name="utm_content" value={pageContext.utm.content ?? ''} />
      <input type="hidden" name="utm_term" value={pageContext.utm.term ?? ''} />

      {/* Role selector — "Choose your path".

          Each card is a compact premium-CTA selector:

            ┌────────────────────────┐
            │ ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔   │   ← active: 2px accent bar
            │ Collector              │   ← label (semibold)
            │ Save original work     │   ← muted microcopy
            └────────────────────────┘

          Two lines per card so the 2-up mobile grid stays compact;
          the selected state's border + faint accent wash + soft
          glow + top edge bar carry the visual weight rather than a
          third copy line. */}
      <fieldset>
        <legend className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
          Choose your path
        </legend>
        {/* Hidden field carries the selected role. Intentionally
            omitted when no role is selected so the zod enum rejects
            cleanly with our custom error message. */}
        {accountType ? (
          <input type="hidden" name="account_type" value={accountType} />
        ) : null}
        <div
          role="radiogroup"
          aria-label="Account type"
          className="mt-2 grid grid-cols-2 gap-2 sm:mt-2.5 sm:grid-cols-4"
        >
          {ACCOUNT_TYPES.map((type) => {
            const meta = ACCOUNT_TYPE_LABELS[type];
            const typeAccent = ROLE_ACTIVE_CLASS[type];
            const active = accountType === type;
            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setAccountType(type)}
                className={cn(
                  'group relative flex flex-col items-start gap-0.5 overflow-hidden rounded-md border px-3 py-2 text-left sm:px-3.5 sm:py-3',
                  'transition-[background-color,border-color,box-shadow,transform] duration-200 ease-editorial',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  // Focus ring always reflects the role's accent so
                  // keyboard users see the same colour story they'll
                  // see on selection.
                  typeAccent.ring,
                  active
                    ? cn(
                        typeAccent.border,
                        typeAccent.bg,
                        typeAccent.glow,
                        'text-foreground',
                      )
                    : 'border-border bg-background-elev text-foreground-soft hover:border-border-strong hover:text-foreground dark:border-border-clay/45 dark:hover:border-border-clay/75',
                )}
              >
                {/* Tiny top-edge accent bar — the premium-CTA
                    selector signal. Only renders when active so the
                    idle grid stays calm; uses `inset-x-0 top-0` so
                    it tracks the card's rounded top edge cleanly. */}
                {active ? (
                  <span
                    aria-hidden
                    className={cn(
                      'pointer-events-none absolute inset-x-0 top-0 h-[2px]',
                      typeAccent.bar,
                    )}
                  />
                ) : null}

                {/* Label — the role's title, kept large/bold. */}
                <span className="text-[0.9375rem] font-semibold tracking-tight leading-tight">
                  {meta.label}
                </span>

                {/* Microcopy — single muted line. Smaller on mobile
                    so the 2-up grid stays compact; `text-pretty`
                    avoids awkward 1-word orphans on the narrow
                    mobile column. */}
                <span className="text-pretty text-[0.6875rem] leading-snug text-muted-foreground/85 group-hover:text-foreground-soft sm:text-[0.75rem]">
                  {meta.micro}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="invite-name">Your name</Label>
        <Input
          id="invite-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="invite-email">Email</Label>
        <Input
          id="invite-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={phoneFieldId}>
          Phone{' '}
          <span className="lowercase tracking-normal text-muted-foreground/70">
            (optional)
          </span>
        </Label>
        <Input
          id={phoneFieldId}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={32}
          value={phoneDisplay}
          onChange={(e) =>
            setPhoneDisplay((prev) =>
              nextInvitePhoneDisplay(prev, e.target.value),
            )
          }
          onBlur={() => {
            if (phoneDisplay.trim().length > 0) {
              setPhoneTouched(true);
            }
          }}
          aria-invalid={showPhoneError || undefined}
          aria-describedby={showPhoneError ? phoneErrorId : undefined}
          placeholder="(555) 555-5555"
        />
        {showPhoneError ? (
          <p
            id={phoneErrorId}
            role="alert"
            className="text-[0.75rem] leading-relaxed text-destructive"
          >
            {INVITE_PHONE_ERROR}
          </p>
        ) : null}
      </div>

      {/*
        SMS consent — revealed only when phone has any content.
        - phone empty       → row hidden (visually calm by default)
        - phone in progress → row visible but disabled, with helper
        - phone valid       → row enabled
        Server forces `consent_sms = false` when phone is null.
      */}
      {phoneDisplay.trim().length > 0 ? (
        <ConsentRow
          id={smsFieldId}
          name="consent_sms"
          checked={consentSms && phoneValidity === 'valid'}
          onChange={setConsentSms}
          disabled={phoneValidity !== 'valid'}
          ariaDescribedBy={
            phoneValidity === 'invalid' ? smsHelperId : undefined
          }
        >
          I agree to receive text messages from Artistrí about early access.
          Message and data rates may apply. Reply STOP to opt out.
          {phoneValidity === 'invalid' ? (
            <span
              id={smsHelperId}
              className="mt-1 block text-[0.6875rem] text-muted-foreground/80"
            >
              Add a valid phone number to enable SMS updates.
            </span>
          ) : null}
        </ConsentRow>
      ) : null}

      <ConsentRow
        id={consentFieldId}
        name="consent_contact"
        checked={consentContact}
        onChange={setConsentContact}
        required
      >
        I agree that Artistrí may contact me about early access and product
        updates.
      </ConsentRow>

      {errorMessage ? (
        // `role="alert"` carries implicit `aria-live="assertive"` and
        // implicit `aria-atomic="true"` per WAI-ARIA. The earlier
        // pass paired it with an explicit `aria-live="polite"` which
        // overrode the implicit assertive announcement on engines
        // that honour the more specific attribute — turning the
        // alert into a polite live-region. Removing the explicit
        // attribute restores the assertive announcement the alert
        // role was chosen for.
        <div
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm leading-relaxed text-destructive"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="pt-0.5 sm:pt-1">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!requiredOk || isPending}
          aria-label={
            isPending
              ? 'Sending invite request'
              : requiredOk
                ? 'Request an invite'
                : 'Submit disabled — complete required fields'
          }
          className={cn(
            'group relative w-full font-semibold',
            // ── Active state ──────────────────────────────────────
            // Brand coral fill + a soft ember glow that echoes the
            // selected role card's glow language. The fill overrides
            // the `primary` variant's paper-on-ink default so the
            // CTA reads as the page's principal action without
            // borrowing the wordmark's neutral palette. The text is
            // explicitly `text-background` (not `/90`) so it always
            // hits ≥WCAG-AA contrast against the ember fill.
            'bg-ember text-background hover:bg-ember/90',
            'shadow-[0_10px_30px_-12px_hsl(var(--ember)/0.55)]',
            'hover:shadow-[0_14px_36px_-12px_hsl(var(--ember)/0.70)]',
            // ── Disabled state ────────────────────────────────────
            // Glass-y, calm muted surface — never the browser-
            // default gray. The label flips to "Complete required
            // fields" so the button is still doing communicative
            // work, just not encouraging activation. We override
            // `pointer-events-none` so the disabled cursor reads;
            // the `disabled` attribute still blocks activation.
            'disabled:pointer-events-auto disabled:cursor-not-allowed',
            'disabled:bg-background-elev disabled:text-muted-foreground',
            'disabled:border disabled:border-border dark:disabled:border-border-clay/45',
            'disabled:shadow-none disabled:opacity-100',
            'disabled:hover:bg-background-elev',
          )}
        >
          {isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden />
              Sending…
            </>
          ) : requiredOk ? (
            <>
              Request an invite
              <ArrowUpRight
                size={16}
                strokeWidth={1.75}
                aria-hidden
                className="transition-transform duration-300 ease-editorial motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
              />
            </>
          ) : (
            // Disabled-label posture: tell the user *why* it's
            // disabled instead of forcing them to guess. No arrow
            // affordance — the button isn't going anywhere yet.
            <>Complete required fields</>
          )}
        </Button>
      </div>

      <p className="text-pretty text-[0.75rem] leading-relaxed text-muted-foreground">
        By submitting, you agree to be contacted about Artistrí early access.
        We do not sell your information. See our{' '}
        <Link
          href="/privacy"
          className="text-foreground-soft underline decoration-muted-foreground/40 underline-offset-[3px] transition-colors duration-150 hover:text-foreground hover:decoration-foreground focus-visible:outline-none focus-visible:text-foreground focus-visible:decoration-foreground"
        >
          privacy
        </Link>{' '}
        and{' '}
        <Link
          href="/terms"
          className="text-foreground-soft underline decoration-muted-foreground/40 underline-offset-[3px] transition-colors duration-150 hover:text-foreground hover:decoration-foreground focus-visible:outline-none focus-visible:text-foreground focus-visible:decoration-foreground"
        >
          terms
        </Link>
        .
      </p>
    </form>
  );
}

/* -------------------- Success -------------------- */

/**
 * Polished success state — replaces the entire form region after
 * a successful (or honeypot-spoofed) submission.
 *
 * Design intent: feel intentional, not toast-like. The animated
 * brand wordmark plays the lead, a calm body line confirms the
 * row landed, and two CTAs let the user either step away or
 * help spread the invite. The mint checkmark dot sits above the
 * wordmark to give the success state its own visual signature
 * separate from the form's hero wordmark above.
 *
 * Reduced-motion is respected via the global `.animate-reveal`
 * rule in `globals.css` — no per-component opt-out needed.
 */
function InviteSuccess() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-reveal rounded-xl border border-border/60 bg-background-elev px-5 py-7 text-center sm:px-9 sm:py-10 dark:bg-[rgba(255,253,249,0.04)]"
    >
      <div className="flex flex-col items-center gap-4 sm:gap-5">
        <span
          aria-hidden
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-mint/40 bg-mint/15 text-mint"
        >
          <Check size={18} strokeWidth={2.5} />
        </span>

        <BrandLogo
          variant="navbar"
          tone="gradient"
          size="sm"
          className="h-[clamp(2.5rem,5vw,3.5rem)]"
          alt=""
        />
      </div>

      <h2 className="product-title mt-5 text-balance text-[1.625rem] sm:mt-6 sm:text-[1.875rem]">
        You&rsquo;re on the list.
      </h2>

      <p className="mx-auto mt-2.5 max-w-md text-pretty text-[0.9375rem] leading-relaxed text-foreground-soft sm:mt-3">
        We&rsquo;ll reach out as private beta spots open.
      </p>

      {/*
        Closing line — quiet, mono, low-contrast. Reads as an
        acknowledgement rather than another sentence the user has
        to parse. The double `border-y` divider lifts it off the
        body copy without adding a heavy block. */}
      <p className="mx-auto mt-5 max-w-xs border-t border-border/40 pt-4 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground/80">
        Thank you for helping shape human-made culture.
      </p>

      <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:mt-7 sm:flex-row sm:gap-3">
        <Link
          href="/"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-[background-color,transform] duration-200 hover:bg-foreground-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-[1px] sm:w-auto"
        >
          <span aria-hidden>←</span> Back to Artistrí
        </Link>

        <ShareInviteButton />
      </div>
    </div>
  );
}

/**
 * "Share with another creator" — uses the Web Share API on mobile
 * (which gets us native sheets on iOS / Android) and falls back to
 * clipboard on desktop with a toast confirmation. We intentionally
 * keep the share URL clean (`/invite`) without a `?source=` so the
 * shared link reads as a personal recommendation, not an
 * attribution-tagged campaign.
 */
function ShareInviteButton() {
  const [shareUrl, setShareUrl] = useState<string>('https://artistri.com/invite');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const u = new URL('/invite', window.location.origin);
    setShareUrl(u.toString());
  }, []);

  const handleShare = useCallback(async () => {
    if (typeof navigator === 'undefined') return;
    const shareData: ShareData = {
      title: 'Artistrí — private beta',
      text: 'Artistrí is opening to artists, collectors, curators, and venues. Join the early invite list.',
      url: shareUrl,
    };
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(shareData);
        return;
      }
    } catch {
      // User dismissed the native sheet — fall through to clipboard
      // so they still have a usable handoff (we don't want a single
      // "Esc" to silently fail the action).
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        toast.copy('Invite link copied');
        return;
      }
    } catch {
      // ignore
    }
    toast.info(shareUrl);
  }, [shareUrl]);

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-border bg-background-elev px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-200 hover:border-border-strong hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-border-clay/50 sm:w-auto"
    >
      <Share2 size={15} strokeWidth={1.75} aria-hidden />
      Share with another creator
    </button>
  );
}

/* -------------------- Consent row -------------------- */

interface ConsentRowProps {
  id: string;
  name: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  required?: boolean;
  disabled?: boolean;
  ariaDescribedBy?: string;
  children: React.ReactNode;
}

function ConsentRow({
  id,
  name,
  checked,
  onChange,
  required,
  disabled,
  ariaDescribedBy,
  children,
}: ConsentRowProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex items-start gap-3 text-[0.8125rem] leading-relaxed text-foreground-soft',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
      )}
    >
      <span className="relative mt-px inline-flex h-[1.125rem] w-[1.125rem] shrink-0 items-center justify-center">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          required={required}
          disabled={disabled}
          aria-describedby={ariaDescribedBy}
          onChange={(e) => onChange(e.target.checked)}
          className="peer absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-0 rounded-[5px] border transition-[background-color,border-color,box-shadow] duration-200',
            'border-border bg-background-elev',
            'dark:border-border-clay/55',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-ember/55 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background',
            checked &&
              'border-ember bg-ember text-background dark:border-ember dark:bg-ember',
          )}
        />
        {checked ? (
          <Check
            size={12}
            strokeWidth={2.5}
            aria-hidden
            className="pointer-events-none relative z-10 text-background"
          />
        ) : null}
      </span>
      <span className="text-pretty">
        {children}
        {required ? (
          <span aria-hidden className="text-ember">
            {' '}
            *
          </span>
        ) : null}
      </span>
    </label>
  );
}
