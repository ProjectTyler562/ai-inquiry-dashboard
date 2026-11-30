import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import { AI_MODEL, getAiClient } from "@/lib/ai/client";
import { AnalysisError, analyzeInquiry } from "@/lib/ai/analyze";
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
    throw toAnalysisError(error);
  }

  // upsert = update the existing analysis, or create one if there isn't one yet.
  const data = { ...result, model: AI_MODEL };
  await db.inquiryAnalysis.upsert({
    where: { inquiryId },
    create: { inquiryId, ...data },
    update: { ...data, createdAt: new Date() },
  });
}

/** Turns SDK errors into messages the owner can act on; logs the details for us. */
function toAnalysisError(error: unknown): AnalysisError {
  if (error instanceof AnalysisError) return error;
  console.error("AI analysis failed", error);

  if (error instanceof Anthropic.AuthenticationError) {
    return new AnalysisError("The Claude API key was rejected. Check ANTHROPIC_API_KEY in .env.");
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new AnalysisError("Too many AI requests right now. Please wait a minute and try again.");
  }
  if (error instanceof Anthropic.APIError) {
    return new AnalysisError("The AI service had a problem. Please try again in a moment.");
  }
  return new AnalysisError("Something went wrong while analysing this inquiry.");
}
