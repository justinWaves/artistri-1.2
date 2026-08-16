'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, LogOut, Settings } from 'lucide-react';
import { signOut } from '@/lib/auth/actions';
import { cn } from '@/lib/cn';

interface AdminIdentityMenuProps {
  email: string;
  fullName: string;
  avatarUrl: string | null;
  title: string | null;
  /** Platform badge — "Super admin" | "Admin". */
  roleLabel: string;
}

export function AdminIdentityMenu({
  email,
  fullName,
  avatarUrl,
  title,
  roleLabel,
}: AdminIdentityMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const primary = fullName.trim() || email;
  const initial = (primary.trim().charAt(0) || 'A').toUpperCase();
  const subtitleLine = title?.trim() ? `${title.trim()} · ${roleLabel}` : roleLabel;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Open menu for ${primary}`}
        className={cn(
          'flex w-full items-center gap-3 rounded-md border border-border bg-background-elev px-3 py-2.5 text-left',
          'transition-colors duration-200 ease-editorial',
          'hover:border-border-strong hover:bg-card',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        )}
      >
        <Avatar avatarUrl={avatarUrl} initial={initial} alt={primary} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{primary}</p>
          <p className="truncate font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
            {subtitleLine}
          </p>
        </div>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={cn(
            'shrink-0 text-muted-foreground transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Admin account menu"
          className={cn(
            'absolute left-0 right-0 top-[calc(100%+0.5rem)] z-30',
            'overflow-hidden rounded-md border border-border-strong bg-background-elev',
            'shadow-raised',
          )}
        >
          <div className="border-b border-border px-3 py-2.5">
            <p className="truncate text-sm text-foreground">{primary}</p>
            <p className="truncate font-mono text-[0.6875rem] text-muted-foreground">{email}</p>
          </div>

          <Link
            href="/admin/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={cn(
              'flex items-center gap-2.5 px-3 py-2.5 text-sm text-foreground-soft transition-colors',
              'hover:bg-card hover:text-foreground',
              'focus-visible:outline-none focus-visible:bg-card focus-visible:text-foreground',
            )}
          >
            <Settings size={14} strokeWidth={1.75} aria-hidden="true" />
            Account settings
          </Link>

          <form action={signOut}>
            <button
              type="submit"
              role="menuitem"
              className={cn(
                'flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm text-foreground-soft transition-colors',
                'hover:bg-card hover:text-foreground',
                'focus-visible:outline-none focus-visible:bg-card focus-visible:text-foreground',
              )}
            >
              <LogOut size={14} strokeWidth={1.75} aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function Avatar({
  avatarUrl,
  initial,
  alt,
}: {
  avatarUrl: string | null;
  initial: string;
  alt: string;
}) {
  if (avatarUrl) {
    return (
      <span className="inline-flex h-9 w-9 shrink-0 overflow-hidden rounded-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl}
          alt={alt}
          draggable={false}
          className="h-full w-full select-none object-cover"
        />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-deep-plum font-semibold text-base text-paper"
    >
      {initial}
    </span>
  );
}
