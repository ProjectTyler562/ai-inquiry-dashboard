import "server-only";

import { AI_MODEL, getAiClient } from "@/lib/ai/client";
import { DraftError, draftReply } from "@/lib/ai/draft-reply";
import { describeApiError } from "@/lib/ai/errors";
import { BUSINESS } from "@/lib/business";
import { getDb } from "@/lib/db";

/**
 * Asks Claude for a new suggested reply and saves it as the inquiry's latest draft.
 * Earlier drafts are kept in the database; the dashboard shows the newest one.
 * Throws a DraftError with an owner-friendly message when something goes wrong.
 */
export async function createReplyDraft(inquiryId: string): Promise<void> {
  const db = getDb();
  const inquiry = await db.inquiry.findUnique({
    where: { id: inquiryId },
    select: { name: true, subject: true, message: true },
  });
  if (!inquiry) throw new DraftError("This inquiry no longer exists.");

  let body;
  try {
    body = await draftReply(getAiClient(), AI_MODEL, inquiry, BUSINESS);
  } catch (error) {
    if (error instanceof DraftError) throw error;
    console.error("AI reply draft failed", error);
    throw new DraftError(
      describeApiError(error) ?? "Something went wrong while drafting a reply.",
    );
  }

  await db.responseDraft.create({ data: { inquiryId, body } });
}
