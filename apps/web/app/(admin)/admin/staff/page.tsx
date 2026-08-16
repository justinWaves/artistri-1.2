import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { canManageAdminRoster } from '@artistri/auth';
import { requireAdmin } from '@/lib/auth/dashboard';
import { listStaffMembers } from '@/lib/admin/staff-queries';
import { getAuthContext } from '@/lib/auth/session';
import { StaffPageClient } from './staff-page-client';

export const dynamic = 'force-dynamic';

export default async function AdminStaffPage() {
  await requireAdmin('/admin/staff');
  const auth = await getAuthContext();
  const staff = await listStaffMembers({ viewerId: auth.profile_id });
  const viewerCanManageRoster = canManageAdminRoster(auth.role);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3">
        <SectionEyebrow>Staff</SectionEyebrow>
        <h1 className="font-sans text-4xl font-semibold leading-tight tracking-tight text-foreground">
          Admin staff
        </h1>
        <p className="max-w-prose text-foreground-soft">
          {viewerCanManageRoster ? (
            <>
              Add or remove admins and assign platform roles (admin vs super admin). Password
              rotations generate a one-time value — Artistrí never stores plaintext passwords.
            </>
          ) : (
            <>
              Roster is view-only for standard admins.{' '}
              <span className="text-foreground">
                Super admins manage invitations, removals, and role changes.
              </span>{' '}
              You can still edit your own profile under{' '}
              <a href="/admin/settings" className="underline underline-offset-2 hover:text-foreground">
                Account settings
              </a>
              .
            </>
          )}
        </p>
      </header>

      <StaffPageClient
        staff={staff}
        viewerId={auth.profile_id}
        viewerCanManageRoster={viewerCanManageRoster}
      />
    </div>
  );
}
