/**
 * Promote founding accounts to super_admin using the service role.
 *
 * Reads apps/web/.env.local — NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.
 *
 *   pnpm promote:founders
 *
 * Safe to re-run (idempotent). Only updates `profiles.role` so it works before
 * migration 0002 (`title` / structured columns). Does not rotate passwords.
 */
import { resolve } from 'node:path';
import { config as loadEnv } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

const FOUNDER_EMAILS: readonly string[] = [
  'lorynn@artistriapp.com',
  'justin@artistriapp.com',
];

function bail(msg: string): never {
  console.error(msg);
  process.exit(1);
}

async function main() {
  loadEnv({ path: resolve(process.cwd(), 'apps/web/.env.local') });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    bail(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n' +
        'Set them in apps/web/.env.local.',
    );
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log(`[promote-founders] ${url}\n`);

  let ok = 0;
  let failed = 0;

  for (const email of FOUNDER_EMAILS) {
    const target = email.toLowerCase();
    const { data: row, error: selErr } = await supabase
      .from('profiles')
      .select('id')
      .ilike('email', target)
      .maybeSingle<{ id: string }>();

    if (selErr) {
      console.error(`  [error] ${email}: ${selErr.message}`);
      failed += 1;
      continue;
    }
    if (!row) {
      console.warn(`  [skip] ${email}: no profile row (sign up or seed first)`);
      failed += 1;
      continue;
    }

    const { error: upErr } = await supabase
      .from('profiles')
      .update({ role: 'super_admin' })
      .eq('id', row.id);

    if (upErr) {
      console.error(`  [error] ${email}: ${upErr.message}`);
      failed += 1;
      continue;
    }

    console.log(`  [ok] ${email} → super_admin`);
    ok += 1;
  }

  console.log(`\n[promote-founders] Done. promoted=${ok} failed/skipped=${failed}`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
