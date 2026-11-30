"use server";

import { after } from "next/server";
import { isAiConfigured } from "@/lib/ai/client";
import { getDb } from "@/lib/db";
import { runInquiryAnalysis } from "@/lib/inquiries/analysis";
import { parseInquiryForm, type InquiryFormState } from "@/lib/inquiries/form";

/**
 * Runs on the server when a customer submits the contact form.
 * Server actions are public endpoints, so the input is always re-validated
 * here — the browser's own checks are only for convenience.
 */
export async function submitInquiry(
  _previous: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  const parsed = parseInquiryForm(formData);
  if (!parsed.ok) {
    return {
      status: "error",
      message: parsed.message,
      fieldErrors: parsed.fieldErrors,
      values: parsed.values,
    };
  }

  try {
    // Status defaults to NEW in the database schema.
    const inquiry = await getDb().inquiry.create({ data: parsed.data, select: { id: true } });

    // Analyse it with AI *after* the customer gets their response, so they
    // never wait on (or see an error from) the AI. The owner can retry from
    // the dashboard if this fails.
    if (isAiConfigured()) {
      after(() =>
        runInquiryAnalysis(inquiry.id).catch((error) =>
          console.error("Automatic analysis failed", error),
        ),
      );
    }
  } catch (error) {
    console.error("Failed to save inquiry", error);
    return {
      status: "error",
      message: "Sorry, something went wrong on our side. Please try again in a moment.",
      fieldErrors: {},
      values: parsed.data,
    };
  }

  return { status: "success" };
}
