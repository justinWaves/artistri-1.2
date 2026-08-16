'use client';

import { useCallback, useState } from 'react';
import { Input, Label } from '@/components/ui/input';
import {
  e164ToUsMask,
  nationalDigitsToUsDisplay,
  usDisplayToNationalDigits,
} from '@/lib/admin/phone-format';

interface AdminPhoneFieldProps {
  id: string;
  name: string;
  label: string;
  defaultValue?: string | null;
  describedBy?: string;
}

/**
 * US masking (+1 (555) 555-0100). If the stored/default value is non‑US E.164
 * (`+44…`), shows a plain field so international numbers stay editable.
 * Server normalizes everything with `normalizePhoneToE164`.
 */
export function AdminPhoneField({
  id,
  name,
  label,
  defaultValue,
  describedBy,
}: AdminPhoneFieldProps) {
  const initial = defaultValue?.trim() ?? '';
  const [intl, setIntl] = useState(
    () => initial.startsWith('+') && !initial.startsWith('+1'),
  );
  const [display, setDisplay] = useState(() => {
    if (!initial) return '';
    if (intl) return initial;
    return e164ToUsMask(initial);
  });

  const applyUsMask = useCallback((raw: string) => {
    const national = usDisplayToNationalDigits(raw);
    setDisplay(nationalDigitsToUsDisplay(national));
  }, []);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder={intl ? '+44 20 7946 0958' : '+1 (555) 555-0100'}
        value={display}
        aria-describedby={describedBy}
        onChange={(e) => {
          const v = e.target.value;
          if (intl) {
            setDisplay(v);
            return;
          }
          const lead = v.trimStart();
          if (lead.startsWith('+') && !lead.startsWith('+1')) {
            setIntl(true);
            setDisplay(v);
            return;
          }
          applyUsMask(v);
        }}
      />
    </div>
  );
}
