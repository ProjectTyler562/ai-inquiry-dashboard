"use server";

import { getDb } from "@/lib/db";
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
    await getDb().inquiry.create({ data: parsed.data });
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
