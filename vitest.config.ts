import path from 'node:path';
import { defineConfig } from 'vitest/config';

/**
 * Root Vitest config — unit tests for pure logic in shared packages
 * and `apps/web/lib` helpers. No Next.js runtime, no Supabase.
 *
 * Run: `pnpm test` (via Turbo) or `pnpm exec vitest run`.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: [
      'packages/auth/src/**/*.test.ts',
      'packages/schemas/src/**/*.test.ts',
      'apps/web/lib/**/*.test.ts',
    ],
    passWithNoTests: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'apps/web'),
    },
  },
});
