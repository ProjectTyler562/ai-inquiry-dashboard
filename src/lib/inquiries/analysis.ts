import "server-only";

import { AI_MODEL, getAiClient } from "@/lib/ai/client";
import { AnalysisError, analyzeInquiry } from "@/lib/ai/analyze";
import { describeApiError } from "@/lib/ai/errors";
import { getDb } from "@/lib/db";

/**
 * Runs the AI analysis for one inquiry and saves it, replacing any earlier one.
 * Throws an AnalysisError with an owner-friendly message when something goes wrong.
 */
export async function runInquiryAnalysis(inquiryId: string): Promise<void> {
  const db = getDb();
  const inquiry = await db.inquiry.findUnique({
    where: { id: inquiryId },
    select: { name: true, subject: true, message: true },
  });
  if (!inquiry) throw new AnalysisError("This inquiry no longer exists.");

  let result;
  try {
    result = await analyzeInquiry(getAiClient(), AI_MODEL, inquiry);
  } catch (error) {
    if (error instanceof AnalysisError) throw error;
    console.error("AI analysis failed", error);
    throw new AnalysisError(
      describeApiError(error) ?? "Something went wrong while analysing this inquiry.",
    );
  }

  // upsert = update the existing analysis, or create one if there isn't one yet.
  const data = { ...result, model: AI_MODEL };
  await db.inquiryAnalysis.upsert({
    where: { inquiryId },
    create: { inquiryId, ...data },
    update: { ...data, createdAt: new Date() },
  });
}
