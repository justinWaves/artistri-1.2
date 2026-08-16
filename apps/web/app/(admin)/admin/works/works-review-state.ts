/**
 * Plain module (not `'use server'`) holding the shared action-state
 * shape + idle constant for the admin work-review queue. Colocated
 * so `actions.ts` stays action-only (Next.js 15 export rule).
 */

export interface WorkReviewActionState {
  status: 'idle' | 'success' | 'error';
  message?: string;
}

export const IDLE_WORK_REVIEW_STATE: WorkReviewActionState = { status: 'idle' };
