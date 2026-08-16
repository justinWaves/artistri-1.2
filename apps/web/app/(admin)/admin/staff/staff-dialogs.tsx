'use client';

import { useActionState, useEffect, useRef, useState } from 'react';

import { AdminPhoneField } from '@/components/admin/phone-field';
import { AdminDialog, AdminDialogFooter } from '@/components/ui/admin-dialog';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import type { StaffMember } from '@/lib/admin/staff-types';

import {
  addAdminAction,
  changeAdminPasswordAction,
  changeStaffPlatformRoleAction,
  removeAdminAction,
  type StaffActionResult,
  updateAdminProfileAction,
} from './actions';

/**
 * # Staff admin dialogs
 *
 * Each function in this module is a small wrapper around
 * `<AdminDialog>` carrying one staff action: Add / Edit / Rotate
 * Password / Change Role / Remove. They were previously inline
 * panels that expanded below a row; the move to modals matches
 * the destructive-confirmation pattern established by the invite
 * list and unifies the admin surface on a single dismissable
 * action surface.
 *
 * # Why dialogs render conditionally instead of always-mounted
 *
 * The page client conditionally mounts these components when the
 * matching "active dialog" state is set. That means `useAction
 * State` resets cleanly on every open/close cycle — there's no
 * stale error message lingering when an admin reopens a dialog
 * after a failed attempt and a deliberate cancel.
 *
 * # Why the result UI stays inside the dialog
 *
 * Several actions return data the admin needs to act on before
 * leaving the dialog (most notably the one-shot generated
 * password from `addAdminAction` / `changeAdminPasswordAction`).
 * Keeping `<ResultMessage>` + `<GeneratedPasswordReveal>` inside
 * the modal body means there's nowhere to scroll away to lose the
 * value before copying it.
 */

const INITIAL_RESULT: StaffActionResult = { ok: true };

/**
 * Unified result handler for staff dialogs.
 *
 * # UX contract
 *
 * | Outcome                     | Feedback channel          | Dialog |
 * |-----------------------------|---------------------------|--------|
 * | Success (no generated pw)   | Global toast (title+desc) | Close  |
 * | Success + generated pw      | Inline reveal + toast     | Stay   |
 * | Error                       | Inline error banner       | Stay   |
 *
 * The previous implementation fired both a global toast AND an
 * inline `<ResultMessage>` for every outcome, which caused:
 *   - Double confirmation noise on success.
 *   - An inline message that persisted below the form even after
 *     the admin had already seen the toast and tried to close.
 *
 * Now:
 *   - Success without a generated password → `onSuccess()` closes
 *     the dialog; the toast is the sole confirmation.
 *   - Success with a generated password → the dialog stays open so
 *     the admin can copy the value. A toast also fires so it's
 *     surfaced at the global level. The inline reveal handles copy.
 *   - Errors → no toast; the inline banner keeps the context
 *     inside the dialog where the admin can fix it.
 *
 * Ref-gated so the effect runs exactly once per result transition
 * — strict-mode safe in dev, idempotent across parent re-renders.
 */
function useStaffDialogResult(
  result: StaffActionResult,
  successMessage: string,
  onSuccess: () => void,
) {
  const lastRef = useRef(result);
  useEffect(() => {
    if (result === lastRef.current) return;
    lastRef.current = result;

    if (!result.ok) return; // errors stay inline — no toast

    // Success: always toast, then close unless there's a generated
    // password that the admin needs to copy first.
    toast.success(successMessage, {
      description: result.message ?? undefined,
    });

    if (!result.generatedPassword) {
      onSuccess(); // closes dialog
    }
    // If generatedPassword is set, the dialog stays open for the
    // inline copy reveal. Admin closes it manually after copying.
  }, [result, successMessage, onSuccess]);
}

/**
 * Inline result display.
 *
 * Errors always show inline (so the admin can read and fix without
 * reopening). Success messages do NOT show inline — the global toast
 * is the confirmation and the dialog closes automatically. The one
 * exception is a generated password, which must stay visible inside
 * the dialog body until the admin copies it.
 */
function ResultMessage({ result }: { result: StaffActionResult }) {
  // Error: show inline banner.
  if (!result.ok) {
    return (
      <div
        role="alert"
        className="mt-4 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs text-foreground"
      >
        {result.message ?? 'Something went wrong.'}
      </div>
    );
  }
  // Generated password: show inline copy UI; the success toast already
  // fired and the dialog stays open until the admin copies the value.
  if (result.generatedPassword) {
    return (
      <div className="mt-4">
        <GeneratedPasswordReveal password={result.generatedPassword} />
      </div>
    );
  }
  // Plain success: dialog is already closing; nothing to render.
  return null;
}

function GeneratedPasswordReveal({ password }: { password: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 space-y-2 rounded-md border border-warn/40 bg-warn/10 p-3">
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-foreground">
        One-time password — copy it now
      </p>
      <p className="text-xs text-foreground-soft">
        Shown exactly once — Artistrí does not store plaintext passwords.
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

/* ============================================================
 * AddAdminDialog
 * ============================================================ */

export function AddAdminDialog({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(addAdminAction, INITIAL_RESULT);
  // Stays open when a generated password is present (admin must copy first).
  // Auto-closes when the admin supplied their own password — no reveal needed.
  useStaffDialogResult(state, 'Admin added', onClose);

  return (
    <AdminDialog
      open
      onClose={onClose}
      title="Add admin"
      description="Creates an auth user with a confirmed email and promotes their profile to role admin."
      size="lg"
      busy={pending}
    >
      <form action={formAction} className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="add-firstName">First name</Label>
          <Input id="add-firstName" name="firstName" required autoComplete="given-name" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="add-lastName">Last name</Label>
          <Input id="add-lastName" name="lastName" required autoComplete="family-name" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="add-title">Title (optional)</Label>
          <Input id="add-title" name="title" placeholder="Operations lead" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="add-email">Work email</Label>
          <Input
            id="add-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@artistriapp.com"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="add-password">Password (optional)</Label>
          <Input
            id="add-password"
            name="password"
            type="text"
            autoComplete="new-password"
            placeholder="Leave blank to generate a strong one"
            minLength={12}
          />
          <p className="text-[0.6875rem] text-muted-foreground">
            Leave blank for a generated password (shown once). Custom values need at least 12
            characters.
          </p>
        </div>
        <AdminDialogFooter>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={pending}>
            {pending ? 'Adding…' : 'Add admin'}
          </Button>
        </AdminDialogFooter>
      </form>
      <ResultMessage result={state} />
    </AdminDialog>
  );
}

/* ============================================================
 * EditProfileDialog
 * ============================================================ */

export function EditProfileDialog({
  member,
  onClose,
}: {
  member: StaffMember;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    updateAdminProfileAction,
    INITIAL_RESULT,
  );
  useStaffDialogResult(state, 'Profile updated', onClose);

  return (
    <AdminDialog
      open
      onClose={onClose}
      title="Edit profile"
      description={member.email}
      size="lg"
      busy={pending}
    >
      <form action={formAction} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="targetId" value={member.id} />
        <div className="space-y-1.5">
          <Label htmlFor={`edit-fn-${member.id}`}>First name</Label>
          <Input
            id={`edit-fn-${member.id}`}
            name="firstName"
            required
            defaultValue={member.firstName ?? ''}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`edit-ln-${member.id}`}>Last name</Label>
          <Input
            id={`edit-ln-${member.id}`}
            name="lastName"
            required
            defaultValue={member.lastName ?? ''}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor={`edit-title-${member.id}`}>Title</Label>
          <Input id={`edit-title-${member.id}`} name="title" defaultValue={member.title ?? ''} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`edit-bd-${member.id}`}>Birthday</Label>
          <Input
            id={`edit-bd-${member.id}`}
            name="birthday"
            type="date"
            defaultValue={member.birthday ?? ''}
            aria-describedby={`edit-bd-help-${member.id}`}
          />
          <p id={`edit-bd-help-${member.id}`} className="text-[0.6875rem] text-muted-foreground">
            Schema-cache errors usually mean migration 0002 is not on Supabase yet.
          </p>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <AdminPhoneField
            id={`edit-ph-${member.id}`}
            name="phone"
            label="Phone"
            defaultValue={member.phone}
            describedBy={`edit-ph-help-${member.id}`}
          />
          <p id={`edit-ph-help-${member.id}`} className="text-[0.6875rem] text-muted-foreground">
            US: ten digits with +1 mask. Other regions: paste +country…
          </p>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor={`edit-av-${member.id}`}>Avatar URL (optional)</Label>
          <Input
            id={`edit-av-${member.id}`}
            name="avatarUrl"
            type="url"
            defaultValue={member.avatarUrl ?? ''}
            placeholder="https://…"
          />
        </div>
        <AdminDialogFooter>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={pending}>
            {pending ? 'Saving…' : 'Save changes'}
          </Button>
        </AdminDialogFooter>
      </form>
      <ResultMessage result={state} />
    </AdminDialog>
  );
}

/* ============================================================
 * ChangePasswordDialog
 * ============================================================ */

export function ChangePasswordDialog({
  member,
  onClose,
}: {
  member: StaffMember;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    changeAdminPasswordAction,
    INITIAL_RESULT,
  );
  // Always stays open: every password rotation returns a generated
  // password that the admin must copy before dismissing.
  useStaffDialogResult(state, 'Password rotated', onClose);

  return (
    <AdminDialog
      open
      onClose={onClose}
      title="Rotate password"
      description={
        member.isSelf
          ? `Rotating your own password (${member.email}).`
          : `Super admins can rotate passwords for other staff — forward the generated value to ${member.email} securely.`
      }
      size="md"
      busy={pending}
    >
      <form action={formAction} className="grid gap-4">
        <input type="hidden" name="targetId" value={member.id} />
        <div className="space-y-1.5">
          <Label htmlFor={`pw-${member.id}`}>New password (optional)</Label>
          <Input
            id={`pw-${member.id}`}
            name="password"
            type="text"
            autoComplete="new-password"
            placeholder="Leave blank to generate a strong one"
            minLength={12}
          />
        </div>
        <AdminDialogFooter>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={pending}>
            {pending ? 'Rotating…' : 'Rotate password'}
          </Button>
        </AdminDialogFooter>
      </form>
      <ResultMessage result={state} />
    </AdminDialog>
  );
}

/* ============================================================
 * ChangeRoleDialog
 * ============================================================ */

export function ChangeRoleDialog({
  member,
  onClose,
}: {
  member: StaffMember;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    changeStaffPlatformRoleAction,
    INITIAL_RESULT,
  );
  useStaffDialogResult(state, 'Role updated', onClose);

  return (
    <AdminDialog
      open
      onClose={onClose}
      title="Platform role"
      description={`Admin — full back-of-house access. Super admin — same plus roster management. Currently editing ${member.email}.`}
      size="md"
      busy={pending}
    >
      <form action={formAction} className="grid gap-4">
        <input type="hidden" name="targetId" value={member.id} />
        <div className="space-y-1.5">
          <Label htmlFor={`role-${member.id}`}>Role</Label>
          <select
            id={`role-${member.id}`}
            name="role"
            defaultValue={member.role}
            className={cn(
              'h-12 w-full rounded-md border border-border bg-background-elev px-4 text-sm text-foreground',
              'transition-[border-color] duration-200 ease-editorial hover:border-border-strong',
              'focus:outline-none focus-visible:border-accent/70',
              'focus-visible:[box-shadow:0_0_0_3px_hsl(var(--accent)/0.16)]',
            )}
          >
            <option value="admin">Admin</option>
            <option value="super_admin">Super admin</option>
          </select>
        </div>
        <AdminDialogFooter>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={pending}>
            {pending ? 'Saving…' : 'Update role'}
          </Button>
        </AdminDialogFooter>
      </form>
      <ResultMessage result={state} />
    </AdminDialog>
  );
}

/* ============================================================
 * RemoveAdminDialog
 * ============================================================ */

export function RemoveAdminDialog({
  member,
  onClose,
}: {
  member: StaffMember;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(removeAdminAction, INITIAL_RESULT);
  // Auto-close on success — the row disappears from the table
  // on revalidation; the toast is the confirmation.
  useStaffDialogResult(state, 'Admin removed', onClose);

  return (
    <AdminDialog
      open
      onClose={onClose}
      title="Remove admin?"
      description={
        <>
          Permanently deletes the auth user and profile for{' '}
          <span className="break-all font-medium text-foreground">{member.email}</span>.
          This cannot be undone.
        </>
      }
      size="sm"
      tone="destructive"
      busy={pending}
    >
      <form action={formAction} className="grid gap-4">
        <input type="hidden" name="targetId" value={member.id} />
        <div className="space-y-1.5">
          <Label htmlFor={`rm-${member.id}`}>
            Type{' '}
            <span className="break-all font-mono text-foreground">{member.email}</span>{' '}
            to confirm
          </Label>
          <Input
            id={`rm-${member.id}`}
            name="confirmEmail"
            required
            autoComplete="off"
            placeholder={member.email}
          />
        </div>
        <AdminDialogFooter>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="destructive" size="sm" disabled={pending}>
            {pending ? 'Removing…' : 'Remove admin'}
          </Button>
        </AdminDialogFooter>
      </form>
      <ResultMessage result={state} />
    </AdminDialog>
  );
}
