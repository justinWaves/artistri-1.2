import * as React from 'react';

import { cn } from '../cn';
import type { AccountType } from '@artistri/product-types';

/**
 * Account-type card — used on the gateway, the apply flow, and the
 * future "switch context" surface. Each variant maps 1:1 to one of
 * the four canonical account types.
 *
 * Visually: an editorial card with eyebrow + title + supporting copy
 * + a soft accent rail on the left edge that uses the account type's
 * canonical hue (collector = stone, creator = ember, curator = deep
 * plum, venue = forest shadow). Renders as a button by default; pass
 * `as="a"` and `href` to render as a link.
 */

export type AccountTypeCardVariant = AccountType;

interface BaseProps {
  type: AccountTypeCardVariant;
  /** Eyebrow line (e.g. "FOR CREATORS"). */
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
  selected?: boolean;
}

type AsButtonProps = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & {
    as?: 'button';
  };

type AsAnchorProps = BaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & {
    as: 'a';
    href: string;
  };

export type AccountTypeCardProps = AsButtonProps | AsAnchorProps;

const RAIL_BY_TYPE: Record<AccountTypeCardVariant, string> = {
  collector: 'before:bg-stone',
  creator: 'before:bg-ember',
  curator: 'before:bg-deep-plum',
  venue: 'before:bg-forest-shadow',
};

export const AccountTypeCard = React.forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  AccountTypeCardProps
>(function AccountTypeCard(props, ref) {
  const { type, eyebrow, title, description, className, selected, ...rest } = props;

  const railClass = RAIL_BY_TYPE[type];

  const baseClass = cn(
    'group relative block w-full rounded-card border border-border-clay bg-paper text-left text-foreground',
    'pl-6 pr-5 py-5 transition-[border-color,box-shadow,transform] duration-300',
    'hover:border-stone hover:shadow-soft active:scale-[0.997]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    // Left accent rail.
    "before:content-[''] before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-pill",
    railClass,
    selected ? 'shadow-soft border-stone' : '',
    className,
  );

  const inner = (
    <>
      <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
        {eyebrow}
      </p>
      <p className="mt-1.5 text-[0.95rem] font-medium leading-snug text-foreground">
        {title}
      </p>
      {description && (
        <p className="mt-2 text-[0.85rem] leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      <span
        aria-hidden
        className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:text-foreground"
      >
        →
      </span>
    </>
  );

  if (props.as === 'a') {
    const { ...anchorRest } = rest as AsAnchorProps;
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        className={baseClass}
        aria-current={selected ? 'page' : undefined}
        {...anchorRest}
      >
        {inner}
      </a>
    );
  }

  // The HTML button `type` attribute is intentionally hardcoded to
  // 'button' — the BaseProps `type` field is the account-type enum
  // (collector / creator / curator / venue), not the form-button
  // type. Card variants never act as a form submit.
  const { type: _omitAccountType, ...buttonRest } = rest as AsButtonProps;
  void _omitAccountType;
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      className={baseClass}
      aria-pressed={selected || undefined}
      {...buttonRest}
    >
      {inner}
    </button>
  );
});
