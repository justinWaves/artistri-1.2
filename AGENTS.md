# AGENTS.md — Artistrí agent operating manual

This file is the **execution contract** for Cursor Cloud Agents, local
Cursor agents, and any SDK-launched sub-agents working in this repo.
Read **`CLAUDE.md` first** for product/design context; read **this file**
for how to take a ticket from issue → PR → merge.

## Workflow (mandatory)

1. **One ticket = one branch = one PR.** Never batch unrelated work.
2. **Read the linked GitHub issue** — acceptance criteria are the
   definition of done, not your interpretation.
3. **Read the sprint brief** if the issue references
   `docs/briefs/creator-pipeline-sprint.md`.
4. **Implement the smallest diff** that satisfies acceptance criteria.
5. **Add or update unit tests** for any new pure logic (Zod schemas,
   validators, auth helpers, invite-code rules).
6. **Run locally before opening PR:**
   ```bash
   pnpm typecheck && pnpm lint && pnpm test && pnpm build
   ```
7. **Open a PR** with the issue number in the title
   (`feat(scope): … (#123)`) and fill the PR template checklist.
8. **Do not merge your own PR** unless explicitly told to. Human or
   lead agent merges after CI is green.

## Quality gate (non-negotiable)

PRs to `main` must pass the **CI / quality** GitHub Action:

| Step | Command |
| --- | --- |
| Typecheck | `pnpm typecheck` |
| Lint | `pnpm lint` |
| Test | `pnpm test` |
| Build | `pnpm build` |

If CI fails, fix and push — do not disable checks or skip tests.

## What to test

- **Do test:** Zod schemas, pure functions, auth routing helpers, invite
  validation/redemption logic, status-transition rules.
- **Do not test (yet):** React component snapshots, full RSC pages,
  Supabase integration without a test harness — keep those for manual QA
  listed in the issue.

Test files live next to source: `*.test.ts` under `packages/*/src/` or
`apps/web/lib/`.

## Repo conventions

- **Monorepo:** pnpm workspaces + Turborepo. Run commands from repo root.
- **Web app:** `apps/web` (Next.js 15 App Router).
- **Schema source of truth:** `supabase/migrations/` + `@artistri/schemas`.
- **Commits:** only when the human asks. Use author email
  `jwmusicco@gmail.com` (installed via `.githooks` on `pnpm install`).

## Ticket scope rules

Each GitHub issue includes **Out of scope** — do not expand scope. Common
hard stops:

- No Stripe charging / credits debit in this sprint.
- No vertical-video hero authoring (image hero only).
- No Journey editor beyond the existing single text note.
- No new primitive UI styles outside `packages/ui` + design tokens.
- Never remove enum values from migrations — schema converges forward.

## Cloud agent environment

`.cursor/environment.json` defines install + verify commands for cloud
agents. If deps change, update that file in the same PR.

## Triggering agents from GitHub

- Comment **`@cursor`** on an issue with label **`agent-ready`** to
  launch a Cloud Agent (requires Cursor ↔ GitHub integration).
- Or assign yourself and implement locally in Cursor.

## Escalation

If acceptance criteria conflict with live code, **live code + migrations
win** (see `CLAUDE.md` precedence). Note the conflict in the PR; do not
silently follow stale docs.
