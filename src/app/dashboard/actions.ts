"use server";

import { refresh } from "next/cache";
import { getDb } from "@/lib/db";
import { z } from "zod";
import { AnalysisError } from "@/lib/ai/analyze";
import { DraftError } from "@/lib/ai/draft-reply";
import { isAiConfigured } from "@/lib/ai/client";
import { requireViewer } from "@/lib/auth/session";
import { runInquiryAnalysis } from "@/lib/inquiries/analysis";
import { createReplyDraft } from "@/lib/inquiries/drafts";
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
  const { isDemo } = await requireViewer();
  const status = statusSchema.safeParse(formData.get("status"));
  if (!status.success) {
    return { error: "That isn't a valid status." };
  }

  // updateMany doesn't throw when the id doesn't exist, so we can report it.
  const result = await getDb().inquiry.updateMany({
    where: { id: inquiryId, isDemo }, // a demo visitor can only change demo inquiries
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
  const { isDemo } = await requireViewer();
  if (!isAiConfigured()) {
    return { error: "AI is turned off: add ANTHROPIC_API_KEY to .env and restart the server." };
  }

  try {
    await runInquiryAnalysis(inquiryId, isDemo);
  } catch (error) {
    if (error instanceof AnalysisError) return { error: error.message };
    throw error;
  }

  refresh();
  return { error: null };
}

export type DraftState = { error: string | null };

/** Asks Claude for a new suggested reply. Nothing is emailed: the owner edits and sends it. */
export async function generateReplyAction(inquiryId: string): Promise<DraftState> {
  const { isDemo } = await requireViewer();
  if (!isAiConfigured()) {
    return { error: "AI is turned off: add ANTHROPIC_API_KEY to .env and restart the server." };
  }

  try {
    await createReplyDraft(inquiryId, isDemo);
  } catch (error) {
    if (error instanceof DraftError) return { error: error.message };
    throw error;
  }

  refresh();
  return { error: null };
}

export type SaveDraftState = { error: string | null; saved: boolean };

const draftBodySchema = z
  .string()
  .trim()
  .min(1, "The reply can't be empty.")
  .max(10_000, "The reply is too long (10,000 characters at most).");

/** Saves the owner's edits to a draft and marks it as edited. */
export async function saveDraftAction(
  inquiryId: string,
  draftId: string,
  _previous: SaveDraftState,
  formData: FormData,
): Promise<SaveDraftState> {
  const { isDemo } = await requireViewer();
  const body = draftBodySchema.safeParse(formData.get("body"));
  if (!body.success) {
    return { error: body.error.issues[0].message, saved: false };
  }

  // Matching on both ids (and the demo flag) stops one inquiry's page from
  // editing another's draft, and demo visitors from editing real ones.
  const result = await getDb().responseDraft.updateMany({
    where: { id: draftId, inquiryId, inquiry: { isDemo } },
    data: { body: body.data, edited: true },
  });
  if (result.count === 0) {
    return { error: "This draft no longer exists.", saved: false };
  }

  refresh();
  return { error: null, saved: true };
}
