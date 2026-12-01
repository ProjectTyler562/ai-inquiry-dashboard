import "server-only";

import { AI_MODEL, getAiClient } from "@/lib/ai/client";
import { DraftError, draftReply } from "@/lib/ai/draft-reply";
import { describeApiError } from "@/lib/ai/errors";
import { aiLimitMessage, reserveAiCall } from "@/lib/ai/usage";
import { BUSINESS } from "@/lib/business";
import { getDb } from "@/lib/db";
import { errorMessage, log } from "@/lib/log";

/**
 * Asks Claude for a new suggested reply and saves it as the inquiry's latest draft.
 * Earlier drafts are kept in the database; the dashboard shows the newest one.
 * `isDemo` keeps demo visitors and the owner on their own inquiries.
 * Throws a DraftError with an owner-friendly message when something goes wrong.
 */
export async function createReplyDraft(inquiryId: string, isDemo: boolean): Promise<void> {
  const db = getDb();
  const inquiry = await db.inquiry.findFirst({
    where: { id: inquiryId, isDemo },
    select: { name: true, subject: true, message: true },
  });
  if (!inquiry) throw new DraftError("This inquiry no longer exists.");

  if (!(await reserveAiCall("reply", isDemo))) {
    throw new DraftError(aiLimitMessage(isDemo));
  }

  const started = Date.now();
  let body;
  try {
    body = await draftReply(getAiClient(), AI_MODEL, inquiry, BUSINESS);
  } catch (error) {
    log("error", "ai.reply_failed", {
      inquiryId,
      isDemo,
      ms: Date.now() - started,
      error: errorMessage(error),
    });
    if (error instanceof DraftError) throw error;
    throw new DraftError(describeApiError(error) ?? "Something went wrong while drafting a reply.");
  }
  log("info", "ai.reply_done", { inquiryId, isDemo, ms: Date.now() - started });

  await db.responseDraft.create({ data: { inquiryId, body } });
}
