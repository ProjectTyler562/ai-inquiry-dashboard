import "server-only";

import { AI_MODEL, getAiClient } from "@/lib/ai/client";
import { AnalysisError, analyzeInquiry } from "@/lib/ai/analyze";
import { describeApiError } from "@/lib/ai/errors";
import { aiLimitMessage, reserveAiCall } from "@/lib/ai/usage";
import { getDb } from "@/lib/db";
import { errorMessage, log } from "@/lib/log";

/**
 * Runs the AI analysis for one inquiry and saves it, replacing any earlier one.
 * `isDemo` keeps demo visitors and the owner on their own inquiries: an id from
 * the other side is treated as not found.
 * Throws an AnalysisError with an owner-friendly message when something goes wrong.
 */
export async function runInquiryAnalysis(inquiryId: string, isDemo: boolean): Promise<void> {
  const db = getDb();
  const inquiry = await db.inquiry.findFirst({
    where: { id: inquiryId, isDemo },
    select: { name: true, subject: true, message: true },
  });
  if (!inquiry) throw new AnalysisError("This inquiry no longer exists.");

  if (!(await reserveAiCall("analysis", isDemo))) {
    throw new AnalysisError(aiLimitMessage(isDemo));
  }

  const started = Date.now();
  let result;
  try {
    result = await analyzeInquiry(getAiClient(), AI_MODEL, inquiry);
  } catch (error) {
    log("error", "ai.analysis_failed", {
      inquiryId,
      isDemo,
      ms: Date.now() - started,
      error: errorMessage(error),
    });
    if (error instanceof AnalysisError) throw error;
    throw new AnalysisError(
      describeApiError(error) ?? "Something went wrong while analysing this inquiry.",
    );
  }
  log("info", "ai.analysis_done", { inquiryId, isDemo, ms: Date.now() - started });

  // upsert = update the existing analysis, or create one if there isn't one yet.
  const data = { ...result, model: AI_MODEL };
  await db.inquiryAnalysis.upsert({
    where: { inquiryId },
    create: { inquiryId, ...data },
    update: { ...data, createdAt: new Date() },
  });
}
