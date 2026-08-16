'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { AdminPhoneField } from '@/components/admin/phone-field';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import type { CurrentAdminProfile } from '@/lib/admin/current-admin-profile';
import {
  changeAdminPasswordAction,
  type StaffActionResult,
  updateAdminProfileAction,
} from '../staff/actions';

/**
 * Mirror a `StaffActionResult` transition as a global toast. The
 * inline `<ResultMessage>` stays for in-form context (and the
 * generated-password reveal lives there); this just surfaces the
 * outcome prominently above the form.
 *
 * Ref-gated so only NEW state objects fire — strict-mode safe in
 * dev, idempotent across parent re-renders in prod.
 */
function useToastOnSettingsResult(
  result: StaffActionResult,
  successMessage: string,
) {
  const lastRef = useRef(result);
  useEffect(() => {
    if (result === lastRef.current) return;
    lastRef.current = result;
    // Don't double-fire on the initial idle render.
    if (result.ok && !result.message && !result.generatedPassword) return;
    if (result.ok) {
      toast.success(successMessage, {
        description: result.message ?? undefined,
      });
    } else {
      toast.error(result.message ?? 'Something went wrong.');
    }
  }, [result, successMessage]);
}

const INITIAL_RESULT: StaffActionResult = { ok: true };

interface SettingsFormsProps {
  profile: CurrentAdminProfile;
}

/**
 * Self-service settings — structured identity fields +
 * password rotation. Actions enforce “self or super_admin only”.
 */
export function SettingsForms({ profile }: SettingsFormsProps) {
  return (
    <div className="grid gap-8">
      <ProfileCard profile={profile} />
      <PasswordCard targetId={profile.id} />
    </div>
  );
}

function ProfileCard({ profile }: SettingsFormsProps) {
  const [state, formAction, pending] = useActionState(
    updateAdminProfileAction,
    INITIAL_RESULT,
  );
  useToastOnSettingsResult(state, 'Profile updated');
  return (
    <Card title="Profile" description="Shown across the back-of-house. Visible to other admins.">
      <form action={formAction} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="targetId" value={profile.id} />

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="settings-email">Sign-in email</Label>
          <Input
            id="settings-email"
            type="email"
            value={profile.email}
            readOnly
            disabled
            aria-describedby="settings-email-help"
          />
          <p id="settings-email-help" className="text-[0.6875rem] text-muted-foreground">
            Read-only for now — changing email triggers Supabase&apos;s confirmation flow.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-firstName">First name</Label>
          <Input
            id="settings-firstName"
            name="firstName"
            required
            defaultValue={profile.firstName ?? ''}
            autoComplete="given-name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="settings-lastName">Last name</Label>
          <Input
            id="settings-lastName"
            name="lastName"
            required
            defaultValue={profile.lastName ?? ''}
            autoComplete="family-name"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="settings-title">Title</Label>
          <Input
            id="settings-title"
            name="title"
            defaultValue={profile.title ?? ''}
            placeholder="Founder & CEO"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-birthday">Birthday</Label>
          <Input
            id="settings-birthday"
            name="birthday"
            type="date"
            defaultValue={profile.birthday ?? ''}
            aria-describedby="settings-birthday-help"
          />
          <p id="settings-birthday-help" className="text-[0.6875rem] text-muted-foreground">
            Uses your browser date picker (ISO YYYY-MM-DD). Errors mentioning schema cache or a
            missing column usually mean Supabase migration{' '}
            <code className="font-mono text-[0.625rem]">0002_profiles_staff_identity_fields</code>{' '}
            has not been applied yet.
          </p>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <AdminPhoneField
            id="settings-phone"
            name="phone"
            label="Phone"
            defaultValue={profile.phone}
            describedBy="settings-phone-help"
          />
          <p id="settings-phone-help" className="text-[0.6875rem] text-muted-foreground">
            US: type ten digits — we mask as +1 (555) 555-0100 and store E.164. Other countries:
            type or paste the full number starting with + (plain field appears automatically).
          </p>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="settings-avatarUrl">Avatar URL (optional)</Label>
          <Input
            id="settings-avatarUrl"
            name="avatarUrl"
            type="url"
            defaultValue={profile.avatarUrl ?? ''}
            placeholder="https://…"
          />
        </div>

        <div className="flex items-center justify-end gap-3 sm:col-span-2">
          <Button type="submit" variant="primary" size="md" disabled={pending}>
            {pending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>
      <ResultMessage result={state} />
    </Card>
  );
}

function PasswordCard({ targetId }: { targetId: string }) {
  const [state, formAction, pending] = useActionState(
    changeAdminPasswordAction,
    INITIAL_RESULT,
  );
  useToastOnSettingsResult(state, 'Password rotated');
  return (
    <Card
      title="Password"
      description="Rotate your sign-in password. After saving, sign out and back in with the new value."
    >
      <form action={formAction} className="grid gap-4">
        <input type="hidden" name="targetId" value={targetId} />

        <div className="space-y-1.5">
          <Label htmlFor="settings-password">New password (optional)</Label>
          <Input
            id="settings-password"
            name="password"
            type="text"
            autoComplete="new-password"
            placeholder="Leave blank to generate a strong one"
            minLength={12}
          />
          <p className="text-[0.6875rem] text-muted-foreground">
            Leave blank for a generated base64url password (shown once). Custom values need at
            least 12 characters.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Button type="submit" variant="primary" size="md" disabled={pending}>
            {pending ? 'Rotating…' : 'Rotate password'}
          </Button>
        </div>
      </form>
      <ResultMessage result={state} />
    </Card>
  );
}

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-background-elev p-6">
      <header className="mb-5">
        <h2 className="font-sans text-2xl font-semibold leading-tight tracking-tight text-foreground">{title}</h2>
        {description ? (
          <p className="mt-1.5 text-sm text-foreground-soft">{description}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}

function ResultMessage({ result }: { result: StaffActionResult }) {
  if (result.ok && !result.message && !result.generatedPassword) return null;
  return (
    <div
      role={result.ok ? 'status' : 'alert'}
      className={cn(
        'mt-4 rounded-md border px-3 py-2 text-xs',
        result.ok
          ? 'border-mint/40 bg-mint/10 text-foreground'
          : 'border-destructive/50 bg-destructive/10 text-foreground',
      )}
    >
      {result.message ?? (result.ok ? 'Done.' : 'Something went wrong.')}
      {result.ok && result.generatedPassword ? (
        <GeneratedPasswordReveal password={result.generatedPassword} />
      ) : null}
    </div>
  );
}

function GeneratedPasswordReveal({ password }: { password: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 space-y-2 rounded-md border border-warn/40 bg-warn/10 p-3">
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-foreground">
        One-time password — copy it now
      </p>
      <p className="text-xs text-foreground-soft">
        Shown exactly once — Artistrí does not retain plaintext passwords.
      </p>
      <div className="flex items-center gap-2">
        <code className="block flex-1 truncate rounded-sm border border-border bg-background px-2 py-1 font-mono text-xs text-foreground">
          {password}
        </code>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(password);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              /* ignore */
            }
          }}
          className="rounded-sm border border-border-strong px-2 py-1 text-[0.6875rem] uppercase tracking-[0.18em] text-foreground-soft transition-colors hover:bg-card hover:text-foreground"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}
