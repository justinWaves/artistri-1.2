/**
 * scripts/seed-admins.ts
 *
 * Idempotently provision Artistrí admin profiles in the live
 * Supabase project read from `apps/web/.env.local`.
 *
 * For each entry in `scripts/admins.json`:
 *
 *   1. Look up the auth user by email (admin API).
 *   2. If missing, create them with `email_confirm: true` and the
 *      provided password.
 *   3. If present, optionally rotate the password to the value in
 *      the JSON file (only when `--rotate-passwords` is passed —
 *      the safe default leaves existing passwords untouched).
 *   4. Upsert `public.profiles` for the user (the
 *      `handle_new_user()` trigger creates a baseline row at
 *      auth-user creation time; we then promote `role` to
 *      `'super_admin'` for founders (see script constants) and
 *      `'admin'` for everyone else — plus `first_name`, `last_name`,
 *      `title`, `avatar_url`.
 *
 * Environment requirements (loaded from `apps/web/.env.local`):
 *   - NEXT_PUBLIC_SUPABASE_URL
 *   - SUPABASE_SERVICE_ROLE_KEY
 *
 * Usage:
 *
 *   pnpm seed:admins                   # create-or-promote, never rotate passwords
 *   pnpm seed:admins --rotate-passwords  # also rotate passwords on existing accounts
 *   pnpm seed:admins --dry-run         # print what would happen, change nothing
 *
 * Credentials hygiene — non-negotiable:
 *
 *   - Each admin gets a UNIQUE strong password. Generate with
 *     `openssl rand -base64 24` (or a password manager). NEVER
 *     reuse a value across admins. NEVER use a memorable shared
 *     value like "admin123".
 *   - `scripts/admins.json` is gitignored. Treat it as a secret
 *     artifact — store the canonical copy in 1Password / sealed
 *     vault and remove the local file when not actively seeding.
 *   - Rotate immediately after seeding: each admin signs in and
 *     changes their password via the dashboard, OR you re-run
 *     `pnpm seed:admins --rotate-passwords` with fresh values.
 *   - This script has NO password fallback — every record must
 *     provide a real, unique value. Placeholder strings from
 *     `scripts/admins.example.json` are explicitly rejected.
 *
 * The actual admin list lives in the gitignored
 * `scripts/admins.json`. A committed `scripts/admins.example.json`
 * documents the schema.
 */

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { config as loadEnv } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

interface AdminSeed {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  /** Job title shown in Staff UI — optional for non-founders. */
  title?: string;
  /** A URL string, or the literal "none" to mean no avatar. */
  avatarUrl: string;
}

/** Founders always seed as super_admin with default titles unless overridden in JSON. */
const FOUNDING_SUPER_ADMINS: Record<string, { title: string }> = {
  'lorynn@artistriapp.com': { title: 'Founder and CEO' },
  'justin@artistriapp.com': { title: 'Founder and CTO' },
};

function seedPlatformRole(email: string): 'admin' | 'super_admin' {
  return FOUNDING_SUPER_ADMINS[email] ? 'super_admin' : 'admin';
}

function seedProfileTitle(email: string, explicit?: string): string | null {
  const trimmed = explicit?.trim();
  if (trimmed) return trimmed;
  return FOUNDING_SUPER_ADMINS[email]?.title ?? null;
}

interface AdminsFile {
  admins: AdminSeed[];
}

// pnpm scripts always invoke from the repo root, which is what we
// want here (apps/web/.env.local + scripts/admins.json are both
// resolved relative to it). Using `process.cwd()` keeps the script
// portable across module systems (`import.meta.dirname` is
// undefined when tsx transpiles to CJS on older Node).
const REPO_ROOT = process.cwd();

async function main() {
  const args = new Set(process.argv.slice(2));
  const rotatePasswords = args.has('--rotate-passwords');
  const dryRun = args.has('--dry-run');

  loadEnv({ path: resolve(REPO_ROOT, 'apps/web/.env.local') });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    bail(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n' +
        'Populate apps/web/.env.local before running this script.',
    );
  }

  const adminsPath = resolve(REPO_ROOT, 'scripts/admins.json');
  let file: AdminsFile;
  try {
    const raw = await readFile(adminsPath, 'utf8');
    file = JSON.parse(raw) as AdminsFile;
  } catch (err) {
    bail(
      `Could not read ${adminsPath}.\n` +
        'Copy scripts/admins.example.json -> scripts/admins.json and fill it in. ' +
        '(scripts/admins.json is gitignored.)\n' +
        `Underlying error: ${(err as Error).message}`,
    );
  }

  if (!Array.isArray(file.admins) || file.admins.length === 0) {
    bail('scripts/admins.json has no `admins` array.');
  }

  // Validate every record up-front. Failing here (before we touch
  // Supabase) keeps weak / placeholder credentials from ever
  // reaching the live project.
  const validationErrors: string[] = [];
  const seenEmails = new Set<string>();
  const seenPasswords = new Set<string>();
  for (const [i, admin] of file.admins.entries()) {
    const issues = validateAdminSeed(admin, i);
    validationErrors.push(...issues);
    if (admin?.email && typeof admin.email === 'string') {
      const normalized = admin.email.trim().toLowerCase();
      if (seenEmails.has(normalized)) {
        validationErrors.push(
          `[${i}] duplicate email "${normalized}" — every admin must be unique.`,
        );
      }
      seenEmails.add(normalized);
    }
    if (admin?.password && typeof admin.password === 'string') {
      if (seenPasswords.has(admin.password)) {
        validationErrors.push(
          `[${i}] reused password — every admin MUST have a unique password.`,
        );
      }
      seenPasswords.add(admin.password);
    }
  }
  if (validationErrors.length > 0) {
    bail(
      'scripts/admins.json failed validation:\n  - ' +
        validationErrors.join('\n  - ') +
        '\nFix the file and re-run.',
    );
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log(
    `\n[seed-admins] Project: ${url}` +
      `\n[seed-admins] Mode:    ${dryRun ? 'DRY RUN (no writes)' : 'WRITE'}` +
      `\n[seed-admins] Rotate:  ${rotatePasswords ? 'YES — existing passwords will be overwritten' : 'no'}` +
      `\n[seed-admins] Admins:  ${file.admins.length}\n`,
  );

  let created = 0;
  let promoted = 0;
  let rotated = 0;
  let unchanged = 0;
  let errors = 0;

  for (const admin of file.admins) {
    try {
      const result = await processAdmin(supabase, admin, {
        dryRun,
        rotatePasswords,
      });
      if (result.created) created += 1;
      if (result.promoted) promoted += 1;
      if (result.rotated) rotated += 1;
      if (!result.created && !result.promoted && !result.rotated) unchanged += 1;
    } catch (err) {
      errors += 1;
      console.error(
        `  [error] ${admin.email}: ${(err as Error).message}`,
      );
    }
  }

  console.log(
    `\n[seed-admins] Done. created=${created} promoted=${promoted} rotated=${rotated} unchanged=${unchanged} errors=${errors}`,
  );

  if (errors > 0) process.exit(1);
}

interface ProcessResult {
  created: boolean;
  promoted: boolean;
  rotated: boolean;
}

async function processAdmin(
  supabase: ReturnType<typeof createClient>,
  admin: AdminSeed,
  opts: { dryRun: boolean; rotatePasswords: boolean },
): Promise<ProcessResult> {
  const email = admin.email.trim().toLowerCase();
  const avatarUrl =
    admin.avatarUrl && admin.avatarUrl !== 'none' ? admin.avatarUrl : null;
  const platformRole = seedPlatformRole(email);
  const profileTitle = seedProfileTitle(email, admin.title);

  console.log(`  [admin] ${email}`);

  const existing = await findUserByEmail(supabase, email);
  let userId: string;
  let created = false;
  let rotated = false;

  if (!existing) {
    if (opts.dryRun) {
      console.log('    would CREATE auth user with email_confirm=true');
      userId = '<would-create>';
    } else {
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password: admin.password,
        email_confirm: true,
        user_metadata: {
          first_name: admin.firstName,
          last_name: admin.lastName,
        },
      });
      if (error) throw error;
      if (!data.user) throw new Error('createUser returned no user');
      userId = data.user.id;
      created = true;
      console.log(`    created auth.users id=${userId}`);
    }
  } else {
    userId = existing.id;
    console.log(`    found existing auth.users id=${userId}`);

    if (opts.rotatePasswords) {
      if (opts.dryRun) {
        console.log('    would ROTATE password');
      } else {
        const { error } = await supabase.auth.admin.updateUserById(userId, {
          password: admin.password,
        });
        if (error) throw error;
        rotated = true;
        console.log('    rotated password');
      }
    }
  }

  // Promote profile — founders land as super_admin with titles.
  let promoted = false;
  if (opts.dryRun && created) {
    console.log(`    would UPSERT profiles row (role='${platformRole}')`);
  } else if (!opts.dryRun) {
    const { error } = await supabase
      .from('profiles')
      .upsert(
        {
          id: userId,
          email,
          first_name: admin.firstName,
          last_name: admin.lastName,
          title: profileTitle,
          avatar_url: avatarUrl,
          role: platformRole,
        },
        { onConflict: 'id' },
      );
    if (error) throw error;
    promoted = true;
    console.log(`    upserted profiles row (role='${platformRole}')`);
  }

  return { created, promoted, rotated };
}

/**
 * Look up an auth user by email. The Supabase admin API doesn't
 * expose a direct "get by email" — we paginate `listUsers()` and
 * match locally. For platforms with thousands of users this would
 * be inefficient; for an admin-seed script with a handful it's
 * fine.
 */
async function findUserByEmail(
  supabase: ReturnType<typeof createClient>,
  email: string,
): Promise<{ id: string } | null> {
  const target = email.toLowerCase();
  let page = 1;
  while (page < 50) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) throw error;
    if (!data || data.users.length === 0) return null;
    const match = data.users.find(
      (u) => (u.email ?? '').toLowerCase() === target,
    );
    if (match) return { id: match.id };
    if (data.users.length < 200) return null;
    page += 1;
  }
  return null;
}

/**
 * Per-record validation. We reject:
 *
 *   - Missing or non-string fields.
 *   - Empty / whitespace-only passwords.
 *   - Passwords shorter than 12 chars (Supabase's default minimum
 *     is 6, but admin accounts are high-value — push it higher
 *     here than the public signup flow).
 *   - Obvious placeholder strings copied straight from
 *     `scripts/admins.example.json`. If your real password
 *     legitimately contains the word "change-me" or angle
 *     brackets, congratulations on the unusual taste — pick a
 *     different one.
 */
function validateAdminSeed(admin: unknown, index: number): string[] {
  const errors: string[] = [];
  if (!admin || typeof admin !== 'object') {
    errors.push(`[${index}] is not an object`);
    return errors;
  }
  const a = admin as Record<string, unknown>;
  for (const field of ['email', 'password', 'firstName', 'lastName'] as const) {
    if (typeof a[field] !== 'string' || (a[field] as string).trim().length === 0) {
      errors.push(`[${index}] missing or empty "${field}"`);
    }
  }
  if (typeof a.password === 'string') {
    const pw = a.password;
    if (pw.length < 12) {
      errors.push(
        `[${index}] password is shorter than 12 characters — pick something stronger`,
      );
    }
    if (PLACEHOLDER_PASSWORD_PATTERNS.some((re) => re.test(pw))) {
      errors.push(
        `[${index}] password looks like the example placeholder — generate a real unique value (e.g. \`openssl rand -base64 24\`)`,
      );
    }
  }
  if (typeof a.email === 'string') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim())) {
      errors.push(`[${index}] "email" is not a valid email`);
    }
  }
  return errors;
}

const PLACEHOLDER_PASSWORD_PATTERNS: RegExp[] = [
  /change[-_ ]?me/i,
  /unique[-_ ]?strong[-_ ]?password/i,
  /set[-_ ]?per[-_ ]?admin/i,
  /^<.*>$/,
  /placeholder/i,
];

function bail(message: string): never {
  console.error(`[seed-admins] ${message}`);
  process.exit(1);
}

main().catch((err) => {
  console.error('[seed-admins] Fatal:', err);
  process.exit(1);
});
