import Link from 'next/link';
import { AdminIdentityMenu } from '@/components/admin-identity-menu';
import { BrandLogo } from '@/components/brand';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { cn } from '@/lib/cn';

interface AdminShellProps {
  children: React.ReactNode;
  pathname?: string;
  identity?: {
    email: string;
    /** Preferred display — typically first + last. */
    fullName: string;
    avatarUrl: string | null;
    /** Job title when set (e.g. Founder and CTO). */
    title: string | null;
    /** Platform badge — "Super admin" | "Admin". */
    roleLabel: string;
  } | null;
}

/**
 * Admin sidebar nav.
 *
 * Grouped by purpose so the sidebar reads as an operational
 * surface, not a flat list:
 *
 *   - Overview / Invite List / Active Users — top-of-funnel and
 *     identity surfaces (the new sprint adds Invite List + the
 *     Active Users placeholder).
 *   - Creators / Works / Collections — content surfaces (existing).
 *   - Uploads / Analytics — moderation + measurement surfaces
 *     (placeholders for now; copy lives on the leaf page).
 *   - Staff — back-of-house roster (existing, super-admin facing).
 *
 * `kind: 'placeholder'` lets the sidebar render a tiny "soon"
 * eyebrow next to surfaces that aren't real yet, so admins
 * understand the click destination is intentional scaffolding
 * rather than a half-finished page.
 */
const NAV = [
  { href: '/admin',              label: 'Overview',     kind: 'live' as const },
  { href: '/admin/invite-list',  label: 'Invite list',  kind: 'live' as const },
  { href: '/admin/users',        label: 'Active users', kind: 'placeholder' as const },
  { href: '/admin/creators',     label: 'Creators',     kind: 'live' as const },
  { href: '/admin/works',        label: 'Works',        kind: 'live' as const },
  { href: '/admin/collections',  label: 'Collections',  kind: 'live' as const },
  { href: '/admin/uploads',      label: 'Uploads',      kind: 'placeholder' as const },
  { href: '/admin/analytics',    label: 'Analytics',    kind: 'placeholder' as const },
  { href: '/admin/staff',        label: 'Staff',        kind: 'live' as const },
] as const;

export function AdminShell({ children, pathname, identity }: AdminShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-wide items-center justify-between px-5 md:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              aria-label="Artistrí admin home"
              className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <BrandLogo variant="navbar" tone="gradient" priority />
            </Link>
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/app"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View App →
            </Link>
          </div>
        </div>
      </header>

      {/*
        Admin layout container is intentionally wider than the editorial
        `container-page` (1180px) — admin tables need horizontal headroom.
        - sidebar collapses to a single column below `lg` so narrow
          windows get the full width for content.
        - sidebar shrinks slightly at `lg` and grows at `xl` to give
          the content area more room when the window is constrained.
      */}
      <div
        className={cn(
          'mx-auto w-full max-w-wide px-5 py-8 md:px-8 lg:px-10',
          'grid gap-8',
          'lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10',
          'xl:grid-cols-[220px_minmax(0,1fr)]',
        )}
      >
        <div className="space-y-6">
          {identity ? (
            <AdminIdentityMenu
              email={identity.email}
              fullName={identity.fullName}
              avatarUrl={identity.avatarUrl}
              title={identity.title}
              roleLabel={identity.roleLabel}
            />
          ) : null}

          <nav aria-label="Admin sections" className="space-y-1">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm transition-colors',
                    active
                      ? 'bg-foreground text-background'
                      : 'text-foreground-soft hover:bg-card hover:text-foreground',
                  )}
                >
                  <span>{item.label}</span>
                  {item.kind === 'placeholder' ? (
                    <span
                      className={cn(
                        'font-mono text-[0.5625rem] uppercase tracking-[0.16em]',
                        active ? 'text-background/70' : 'text-muted-foreground/70',
                      )}
                    >
                      Soon
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>
        <main>{children}</main>
      </div>
    </div>
  );
}
