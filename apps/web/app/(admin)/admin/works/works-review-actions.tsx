'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import type { WorkReviewAction } from '@artistri/schemas';

import { cn } from '@/lib/cn';
import { toast } from '@/components/ui/toast';

import { reviewWork } from './actions';
import {
  IDLE_WORK_REVIEW_STATE,
  type WorkReviewActionState,
} from './works-review-state';

interface WorkReviewActionsProps {
  workId: string;
  status: string;
}

interface ActionSpec {
  value: WorkReviewAction;
  label: string;
  tone: 'primary' | 'neutral' | 'danger';
}

/** Which actions are offered for a given current status. */
function actionsForStatus(status: string): ActionSpec[] {
  switch (status) {
    case 'submitted':
    case 'approved':
      return [
        { value: 'approve', label: 'Approve', tone: 'primary' },
        { value: 'request_changes', label: 'Request changes', tone: 'neutral' },
        { value: 'remove', label: 'Remove', tone: 'danger' },
      ];
    case 'published':
      return [
        { value: 'feature', label: 'Feature', tone: 'primary' },
        { value: 'request_changes', label: 'Request changes', tone: 'neutral' },
        { value: 'remove', label: 'Remove', tone: 'danger' },
      ];
    case 'featured':
      return [
        { value: 'unfeature', label: 'Unfeature', tone: 'neutral' },
        { value: 'request_changes', label: 'Request changes', tone: 'neutral' },
        { value: 'remove', label: 'Remove', tone: 'danger' },
      ];
    default:
      return [{ value: 'approve', label: 'Publish', tone: 'primary' }];
  }
}

const TONE_CLASS: Record<ActionSpec['tone'], string> = {
  primary: 'bg-foreground text-background hover:bg-foreground-soft',
  neutral:
    'bg-background-elev text-foreground border border-border hover:bg-card',
  danger:
    'bg-transparent text-destructive border border-destructive/40 hover:bg-destructive-soft',
};

/**
 * Per-row moderation controls for `/admin/works`.
 *
 * One `<form>` bound to the `reviewWork` server action. Each button
 * is a submit that carries its own `action` value, so a single
 * action handles every transition. The optional note textarea is
 * only consumed by `request_changes`.
 */
export function WorkReviewActions({ workId, status }: WorkReviewActionsProps) {
  const [state, formAction, pending] = useActionState<
    WorkReviewActionState,
    FormData
  >(reviewWork, IDLE_WORK_REVIEW_STATE);
  const [showNote, setShowNote] = useState(false);
  const lastStatusRef = useRef(state.status);

  useEffect(() => {
    if (state.status === lastStatusRef.current) return;
    lastStatusRef.current = state.status;
    if (state.status === 'success') {
      toast.success(state.message ?? 'Done.');
    } else if (state.status === 'error') {
      toast.error(state.message ?? 'Something went wrong.');
    }
  }, [state]);

  const actions = actionsForStatus(status);

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <input type="hidden" name="work_id" value={workId} />

      {showNote ? (
        <textarea
          name="note"
          rows={2}
          placeholder="Optional note to the creator…"
          className="w-full min-w-[16rem] rounded-md border border-border bg-background-elev px-3 py-2 text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-ring"
        />
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-2">
        {actions.map((a) => (
          <button
            key={a.value}
            type="submit"
            name="action"
            value={a.value}
            disabled={pending}
            onClick={() => {
              if (a.value === 'request_changes' && !showNote) {
                // First click reveals the note field; the submit still
                // fires (note simply empty on this pass).
                setShowNote(true);
              }
            }}
            className={cn(
              'inline-flex h-9 items-center rounded-md px-3 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-50',
              TONE_CLASS[a.tone],
            )}
          >
            {a.label}
          </button>
        ))}
      </div>
    </form>
  );
}
