'use client';

import { useState } from 'react';
import { Plus, UserCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  formatStaffFullName,
  formatStaffPlatformRoleLabel,
} from '@/lib/admin/profile-display';
import { e164ToUsMask } from '@/lib/admin/phone-format';
import { cn } from '@/lib/cn';
import type { StaffMember } from '@/lib/admin/staff-types';

import {
  AddAdminDialog,
  ChangePasswordDialog,
  ChangeRoleDialog,
  EditProfileDialog,
  RemoveAdminDialog,
} from './staff-dialogs';
import { StaffRowActions } from './staff-row-actions';

/**
 * # Staff page client
 *
 * Renders the staff roster table + drives the dialog-based action
 * surface. After the dialog refactor (matching the invite-list
 * pattern), this module is intentionally lean:
 *
 *   - Owns a single `activeRowDialog` state for per-row actions
 *     (Edit / Password / Role / Remove). One row's action surface
 *     at a time — opening another implicitly closes the first.
 *   - Owns `addOpen` for the top-level "Add admin" dialog.
 *   - Each `StaffRow` is a pure renderer + signals which action
 *     was selected via `onSelectAction(kind, member)`.
 *
 * All form / action / toast / result-message wiring lives inside
 * the dialog components in `staff-dialogs.tsx`.
 *
 * # Why conditional rendering for dialogs
 *
 * Dialogs mount when their entry in state is set and unmount on
 * close. That means `useActionState` resets on every open/close
 * cycle — no stale error messages haunting a re-opened dialog
 * after a deliberate cancel.
 */

interface StaffPageClientProps {
  staff: StaffMember[];
  viewerId: string | null;
  viewerCanManageRoster: boolean;
}

/** The set of per-row dialogs that target a specific staff member. */
type RowDialogKind = 'edit' | 'password' | 'role' | 'remove';

interface RowDialogState {
  kind: RowDialogKind;
  member: StaffMember;
}

export function StaffPageClient({
  staff,
  viewerId,
  viewerCanManageRoster,
}: StaffPageClientProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [rowDialog, setRowDialog] = useState<RowDialogState | null>(null);

  const closeRowDialog = () => setRowDialog(null);
  const openRowDialog = (kind: RowDialogKind, member: StaffMember) => {
    setRowDialog({ kind, member });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
          {staff.length} {staff.length === 1 ? 'member' : 'members'}
        </p>
        {viewerCanManageRoster ? (
          <Button
            variant="primary"
            size="sm"
            type="button"
            onClick={() => setAddOpen(true)}
          >
            <Plus size={14} aria-hidden="true" />
            Add admin
          </Button>
        ) : null}
      </div>

      {/*
        # Sticky Actions column
        The Actions column is pinned to the right edge of the scroll
        container so the `…` trigger stays reachable when the table
        overflows horizontally (e.g. on narrow viewports where Last
        sign-in or Birthday push the table past the container width).
        Mirrors the pattern in `/admin/invite-list`.

        `bg-background-soft` matches the existing thead bar in both
        themes; `bg-background` on the body cell matches the row's
        effective background. Both are solid colours so scrolling
        content underneath the sticky cell doesn't bleed through.
      */}
      <div className="overflow-x-auto overflow-hidden rounded-lg border border-border">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-background-soft text-left">
            <tr className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="hidden px-4 py-3 md:table-cell">Phone</th>
              <th className="hidden px-4 py-3 lg:table-cell">Birthday</th>
              <th className="px-4 py-3">Last sign-in</th>
              <th className="sticky right-0 z-[1] border-l border-border bg-background-soft px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {staff.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-foreground-soft">
                  No admins on the platform yet.
                </td>
              </tr>
            ) : (
              staff.map((member) => (
                <StaffRow
                  key={member.id}
                  member={member}
                  viewerId={viewerId}
                  viewerCanManageRoster={viewerCanManageRoster}
                  onSelectAction={openRowDialog}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/*
        Top-level Add admin dialog — mounted only while open so the
        form / action state reset on every open.
      */}
      {addOpen ? <AddAdminDialog onClose={() => setAddOpen(false)} /> : null}

      {/*
        Per-row dialogs — exactly one mounted at a time. Each takes
        the row's `member` for identity context and uses its own
        server action behind the scenes.
      */}
      {rowDialog?.kind === 'edit' ? (
        <EditProfileDialog member={rowDialog.member} onClose={closeRowDialog} />
      ) : null}
      {rowDialog?.kind === 'password' ? (
        <ChangePasswordDialog member={rowDialog.member} onClose={closeRowDialog} />
      ) : null}
      {rowDialog?.kind === 'role' ? (
        <ChangeRoleDialog member={rowDialog.member} onClose={closeRowDialog} />
      ) : null}
      {rowDialog?.kind === 'remove' ? (
        <RemoveAdminDialog member={rowDialog.member} onClose={closeRowDialog} />
      ) : null}
    </div>
  );
}

function StaffRow({
  member,
  viewerId,
  viewerCanManageRoster,
  onSelectAction,
}: {
  member: StaffMember;
  viewerId: string | null;
  viewerCanManageRoster: boolean;
  onSelectAction: (kind: RowDialogKind, member: StaffMember) => void;
}) {
  const isSelf = viewerId !== null && member.id === viewerId;
  const canEditProfile = viewerCanManageRoster || isSelf;
  const canRotatePassword = viewerCanManageRoster || isSelf;

  const displayName = formatStaffFullName({
    firstName: member.firstName,
    lastName: member.lastName,
    email: member.email,
  });

  // `bg-card` is the opaque-bg shield for the sticky Actions cell:
  // in dark mode `--card` ≡ `--background-elev`, in light mode the
  // 1% lightness delta is imperceptible — visually merges with the
  // row, yet solid enough that scrolled cells don't bleed through.
  //
  // For `isSelf`, the row gains a `bg-card/40` tint; using solid
  // `bg-card` on the sticky cell is a near-exact composite match
  // and avoids the cell looking like a stripe against the rest of
  // the row.
  const stickyCellBg = isSelf ? 'bg-card' : 'bg-background';

  return (
    <tr className={cn(isSelf && 'bg-card/40')}>
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <UserCircle
            size={28}
            strokeWidth={1.5}
            aria-hidden="true"
            className="text-muted-foreground"
          />
          <div>
            <p className="font-medium text-foreground">{displayName}</p>
            {isSelf ? (
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
                You
              </p>
            ) : null}
          </div>
        </div>
      </td>
      <td className="max-w-[10rem] truncate px-4 py-4 text-foreground-soft">
        {member.title ?? '—'}
      </td>
      <td className="px-4 py-4 font-mono text-xs text-foreground-soft">{member.email}</td>
      <td className="px-4 py-4">
        <Badge variant={member.role === 'super_admin' ? 'status' : 'neutral'}>
          {formatStaffPlatformRoleLabel(member.role)}
        </Badge>
      </td>
      <td className="hidden px-4 py-4 text-foreground-soft md:table-cell">
        {member.phone ? e164ToUsMask(member.phone) : '—'}
      </td>
      <td className="hidden px-4 py-4 text-foreground-soft lg:table-cell">
        {member.birthday ?? '—'}
      </td>
      <td className="px-4 py-4 text-foreground-soft">
        {member.lastSignInAt
          ? new Date(member.lastSignInAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })
          : '—'}
      </td>
      <td
        className={cn(
          'sticky right-0 z-[1] border-l border-border px-4 py-4 text-right align-middle',
          stickyCellBg,
        )}
      >
        <StaffRowActions
          isSelf={isSelf}
          canEditProfile={canEditProfile}
          canRotatePassword={canRotatePassword}
          viewerCanManageRoster={viewerCanManageRoster}
          onSelectPanel={(panel) => {
            // `'none'` is unreachable from the menu (the menu only
            // emits the four action kinds), but the type allows it.
            if (panel === 'none') return;
            onSelectAction(panel, member);
          }}
        />
      </td>
    </tr>
  );
}
