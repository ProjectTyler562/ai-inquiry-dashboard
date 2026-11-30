"use server";

import { refresh } from "next/cache";
import { getDb } from "@/lib/db";
import { AnalysisError } from "@/lib/ai/analyze";
import { isAiConfigured } from "@/lib/ai/client";
import { runInquiryAnalysis } from "@/lib/inquiries/analysis";
import { statusSchema } from "@/lib/inquiries/status";

export type StatusUpdateState = { error: string | null };

/**
 * Changes an inquiry's status (New → In progress → Completed).
 * The inquiry id is bound on the server page; the new status comes from the
 * button the owner clicked. Both are checked here because server actions
 * are public endpoints.
 */
export async function updateInquiryStatus(
  inquiryId: string,
  _previous: StatusUpdateState,
  formData: FormData,
): Promise<StatusUpdateState> {
  const status = statusSchema.safeParse(formData.get("status"));
  if (!status.success) {
    return { error: "That isn't a valid status." };
  }

  // updateMany doesn't throw when the id doesn't exist, so we can report it.
  const result = await getDb().inquiry.updateMany({
    where: { id: inquiryId },
    data: { status: status.data },
  });
  if (result.count === 0) {
    return { error: "This inquiry no longer exists." };
  }

  // Re-render the current page so the new status shows everywhere on it.
  refresh();
  return { error: null };
}

export type AnalyzeState = { error: string | null };

/** Asks Claude to (re-)analyse an inquiry when the owner clicks the button. */
export async function analyzeInquiryAction(inquiryId: string): Promise<AnalyzeState> {
  if (!isAiConfigured()) {
    return { error: "AI is turned off: add ANTHROPIC_API_KEY to .env and restart the server." };
  }

  try {
    await runInquiryAnalysis(inquiryId);
  } catch (error) {
    if (error instanceof AnalysisError) return { error: error.message };
    throw error;
  }

  refresh();
  return { error: null };
}
