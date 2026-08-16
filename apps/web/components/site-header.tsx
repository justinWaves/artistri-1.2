import Link from 'next/link';
import { BrandLogo } from '@/components/brand';
import { SignOutButton } from '@/components/auth/sign-out-button';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { getAuthContext } from '@/lib/auth/session';
import { cn } from '@/lib/cn';
import { ADMIN_ROLES } from '@artistri/auth';

interface SiteHeaderProps {
  variant?: 'editorial' | 'minimal';
  className?: string;
}

export async function SiteHeader({ variant = 'editorial', className }: SiteHeaderProps) {
  const auth = await getAuthContext();
  const isSignedIn = Boolean(auth.profile_id);
  const isAdmin = ADMIN_ROLES.includes(auth.role);

  return (
    <header
      className={cn(
        'sticky top-0 z-30',
        'border-b border-border/60',
        'bg-background/70 backdrop-blur-xl backdrop-saturate-150',
        'supports-[backdrop-filter]:bg-background/60',
        className,
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="Artistrí home"
          className={cn(
            'inline-flex items-center',
            'transition-opacity duration-200 hover:opacity-80',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm',
          )}
        >
          <BrandLogo variant="navbar" tone="gradient" priority />
        </Link>

        {variant === 'editorial' && (
          <nav className="hidden items-center gap-10 md:flex" aria-label="Primary">
            <NavLink href="/collections/first-light">Collections</NavLink>
            <NavLink href="/about">About</NavLink>
          </nav>
        )}

        <div className="flex items-center gap-2">
          {isSignedIn ? (
            <>
              {isAdmin ? (
                <Link
                  href="/admin"
                  className={cn(navLinkBase, 'hidden sm:inline-flex')}
                >
                  Admin
                </Link>
              ) : null}
              <span
                className="hidden max-w-[14ch] truncate font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground md:inline-block"
                title={auth.email ?? undefined}
              >
                {auth.email ?? 'Signed in'}
              </span>
              <ThemeToggle />
              <SignOutButton className="hidden sm:inline-flex" />
            </>
          ) : (
            <>
              <Link
                href="/apply"
                className={cn(navLinkBase, 'hidden sm:inline-flex')}
              >
                For creators
              </Link>
              <ThemeToggle />
              <Button asChild variant="secondary" size="sm" className="rounded-md">
                <Link href="/">Sign in</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

const navLinkBase = cn(
  'font-mono text-[0.6875rem] uppercase tracking-[0.18em]',
  'text-muted-foreground hover:text-foreground transition-colors duration-200',
);

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        'relative font-mono text-[0.6875rem] uppercase tracking-[0.18em]',
        'text-muted-foreground transition-colors duration-200',
        'hover:text-foreground',
        'after:absolute after:left-0 after:right-0 after:-bottom-2 after:h-px',
        'after:scale-x-0 after:bg-foreground after:transition-transform after:duration-300 after:ease-editorial',
        'hover:after:scale-x-100',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm',
      )}
    >
      {children}
    </Link>
  );
}
