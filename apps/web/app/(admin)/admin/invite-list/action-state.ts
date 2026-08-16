/**
 * Plain TypeScript module — *not* `'use server'`.
 *
 * Holds the shared shape and idle constant used by `actions.ts` and
 * the `InviteRowActions` client component.
 *
 * # Why this file exists
 *
 * Next.js 15 enforces that every export from a `'use server'` file
 * must be an async function (so the bundler can register each one
 * as a callable server action). A plain object like `IDLE_STATE`
 * or a TS interface alongside the actions trips:
 *
 *   "A 'use server' file can only export async functions, found object."
 *
 * Co-locating the constants/types here keeps `actions.ts` purely
 * action-shaped while clients can still import the idle state
 * without dragging in the action runtime.
 */

export interface InviteActionState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  /** Present after Send invite / Resend — for copy toast / clipboard. */
  inviteCode?: string;
  inviteUrl?: string;
}

export const IDLE_STATE: InviteActionState = { status: 'idle' };
