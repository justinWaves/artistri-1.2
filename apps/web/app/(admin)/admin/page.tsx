import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { Surface } from '@/components/ui/surface';
import { formatWelcomeFirstName } from '@/lib/admin/profile-display';
import { getCurrentAdminProfile } from '@/lib/auth/admin-profile';

export default async function AdminOverviewPage() {
  const profile = await getCurrentAdminProfile();
  const firstName = formatWelcomeFirstName({
    firstName: profile?.firstName ?? null,
    lastName: profile?.lastName ?? null,
    email: profile?.email ?? '',
  });

  return (
    <div className="space-y-12">
      <header>
        <SectionEyebrow>Curation desk</SectionEyebrow>
        <h1 className="mt-3 font-sans text-4xl font-semibold leading-tight tracking-tight text-foreground">
          Welcome back, {firstName}.
        </h1>
        {profile?.title ? (
          <p className="mt-2 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
            {profile.title}
          </p>
        ) : null}
        <p className="mt-3 max-w-prose text-foreground-soft">
          Approve creators, review works, build collections. The home page is your editorial
          surface — counts and signals will populate as the platform fills in.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="Pending creator approvals" value="—" />
        <Stat label="Submitted works" value="—" />
        <Stat label="Open reports" value="—" />
      </section>

      <p className="text-sm text-muted-foreground">
        Counts will populate once <code>getSupabaseServer()</code> is wired against a real
        project.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Surface variant="paper" padding="md">
      <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-3 font-sans text-4xl font-semibold tracking-tight text-foreground">{value}</p>
    </Surface>
  );
}
