import { z } from "zod";
import { inquirySchema, type InquiryInput } from "@/lib/validation/inquiry";

export const INQUIRY_FIELDS = ["name", "email", "subject", "message"] as const;
export type InquiryField = (typeof INQUIRY_FIELDS)[number];

/** What the form shows after each submit attempt. */
export type InquiryFormState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      message: string;
      fieldErrors: Partial<Record<InquiryField, string>>;
      /** What the customer typed, so the form can refill itself. */
      values: Partial<Record<InquiryField, string>>;
    };

export const initialInquiryFormState: InquiryFormState = { status: "idle" };

type ParseResult =
  | { ok: true; data: InquiryInput }
  | Extract<InquiryFormState, { status: "error" }> & { ok: false };

/**
 * Turns raw form data into a validated inquiry, or into friendly
 * per-field error messages. Kept separate from the server action so it can be
 * unit tested without a database.
 */
export function parseInquiryForm(formData: FormData): ParseResult {
  const values: Partial<Record<InquiryField, string>> = {};
  for (const field of INQUIRY_FIELDS) {
    const raw = formData.get(field);
    values[field] = typeof raw === "string" ? raw : "";
  }

  const result = inquirySchema.safeParse(values);
  if (result.success) {
    return { ok: true, data: result.data };
  }

  // Show only the first problem for each field — one clear message at a time.
  const flattened = z.flattenError(result.error).fieldErrors;
  const fieldErrors: Partial<Record<InquiryField, string>> = {};
  for (const field of INQUIRY_FIELDS) {
    const first = flattened[field]?.[0];
    if (first) fieldErrors[field] = first;
  }

  return {
    ok: false,
    status: "error",
    message: "Please fix the highlighted fields.",
    fieldErrors,
    values,
  };
}
