import { redirect } from 'next/navigation';
import { canAccessAdmin } from '@artistri/auth';
import { AdminShell } from '@/components/admin-shell';
import {
  formatStaffFullName,
  formatStaffPlatformRoleLabel,
} from '@/lib/admin/profile-display';
import { getCurrentAdminProfile } from '@/lib/auth/admin-profile';
import { getAuthContext } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const auth = await getAuthContext();

  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  if (supabaseConfigured && !auth.profile_id) {
    redirect('/admin/sign-in?redirect=/admin');
  }
  if (supabaseConfigured && !canAccessAdmin(auth.role)) {
    redirect('/unauthorized');
  }

  const profile = await getCurrentAdminProfile();
  const identity = profile
    ? {
        email: profile.email,
        fullName: formatStaffFullName({
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
        }),
        avatarUrl: profile.avatarUrl,
        title: profile.title,
        roleLabel: formatStaffPlatformRoleLabel(auth.role),
      }
    : null;

  return <AdminShell identity={identity}>{children}</AdminShell>;
}
