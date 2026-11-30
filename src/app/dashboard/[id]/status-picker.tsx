"use client";

import { useActionState } from "react";
import { updateInquiryStatus, type StatusUpdateState } from "../actions";
import { INQUIRY_STATUSES, STATUS_LABELS, type InquiryStatus } from "@/lib/inquiries/status";

const initialState: StatusUpdateState = { error: null };

/** A row of buttons, one per status. Clicking one saves it straight away. */
export function StatusPicker({ inquiryId, current }: { inquiryId: string; current: InquiryStatus }) {
  // .bind fixes the first argument, so the action knows which inquiry to update.
  const [state, formAction, pending] = useActionState(
    updateInquiryStatus.bind(null, inquiryId),
    initialState,
  );

  return (
    <form action={formAction}>
      <fieldset disabled={pending}>
        <legend className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">Status</legend>
        <div className="inline-flex flex-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-700 dark:bg-zinc-800">
          {INQUIRY_STATUSES.map((status) => {
            const active = status === current;
            return (
              <button
                key={status}
                type="submit"
                name="status"
                value={status}
                aria-pressed={active}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-wait ${
                  active
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-950 dark:text-zinc-50"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
                }`}
              >
                {STATUS_LABELS[status]}
              </button>
            );
          })}
        </div>
      </fieldset>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm">
        {pending ? (
          <span className="text-zinc-500">Saving…</span>
        ) : state.error ? (
          <span className="text-red-600 dark:text-red-400">{state.error}</span>
        ) : null}
      </p>
    </form>
  );
}
