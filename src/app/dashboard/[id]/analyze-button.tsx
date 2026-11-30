"use client";

import { useActionState } from "react";
import { analyzeInquiryAction } from "../actions";

/** "Analyze with AI" / "Re-analyze" button, with a loading and error state. */
export function AnalyzeButton({
  inquiryId,
  hasAnalysis,
}: {
  inquiryId: string;
  hasAnalysis: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    analyzeInquiryAction.bind(null, inquiryId),
    { error: null },
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-3">
      <button
        type="submit"
        disabled={pending}
        className={
          hasAnalysis
            ? "rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-700 ring-1 ring-zinc-300 transition hover:bg-zinc-100 disabled:opacity-60 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-zinc-800"
            : "rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
        }
      >
        {pending ? "Analyzing…" : hasAnalysis ? "Re-analyze" : "Analyze with AI"}
      </button>
      <p aria-live="polite" className="text-sm text-red-600 dark:text-red-400">
        {!pending && state.error}
      </p>
    </form>
  );
}
