import { redirect } from 'next/navigation';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { requireAdmin } from '@/lib/auth/dashboard';
import { getCurrentAdminProfile } from '@/lib/auth/admin-profile';
import { SettingsForms } from './settings-forms';

export const dynamic = 'force-dynamic';

/**
 * /admin/settings — self-service identity + password for the
 * signed-in admin. Uses `updateAdminProfileAction` and
 * `changeAdminPasswordAction` from the Staff module so guards
 * stay centralized.
 */
export default async function AdminSettingsPage() {
  await requireAdmin('/admin/settings');
  const profile = await getCurrentAdminProfile();
  if (!profile) {
    redirect('/admin/sign-in?redirect=/admin/settings');
  }

  return (
    <div className="space-y-10">
      <header>
        <SectionEyebrow>Account</SectionEyebrow>
        <h1 className="mt-3 font-sans text-4xl font-semibold leading-tight tracking-tight text-foreground">
          Account settings
        </h1>
        <p className="mt-3 max-w-prose text-foreground-soft">
          Update your name, title, contact info, and avatar — or rotate your password. Sign-in
          email isn&apos;t editable from this surface yet.
        </p>
      </header>

      <SettingsForms profile={profile} />
    </div>
  );
}
