import { Badge } from '@/components/ui/badge';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';

export default function AdminCreatorsPage() {
  return (
    <div className="space-y-8">
      <header>
        <SectionEyebrow>Creators</SectionEyebrow>
        <h1 className="mt-3 font-sans text-4xl font-semibold leading-tight tracking-tight text-foreground">
          Creator approvals
        </h1>
      </header>

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-background-soft text-left">
            <tr className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Verification</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-4 font-medium text-foreground">Theo Ines</td>
              <td className="px-4 py-4 font-mono text-xs text-foreground-soft">theo-ines</td>
              <td className="px-4 py-4">
                <Badge variant="status">onboarded</Badge>
              </td>
              <td className="px-4 py-4">
                <Badge variant="neutral">unverified</Badge>
              </td>
              <td className="px-4 py-4 text-right">
                <button
                  type="button"
                  disabled
                  className="rounded-md border border-border-strong px-3 py-1 text-xs text-foreground-soft hover:bg-card disabled:opacity-50"
                >
                  Approve (TODO)
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        TODO: replace static row with{' '}
        <code>creatorQueries.listPendingApprovals(supabase)</code> and Server Action mutations
        gated by <code>canApproveCreators(actor)</code>.
      </p>
    </div>
  );
}
