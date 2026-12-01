"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { isAiConfigured } from "@/lib/ai/client";
import { getDb } from "@/lib/db";
import { runInquiryAnalysis } from "@/lib/inquiries/analysis";
import { parseInquiryForm, type InquiryFormState } from "@/lib/inquiries/form";
import { errorMessage, log } from "@/lib/log";
import { clientIp, hashIp } from "@/lib/ip";
import { checkSpamSignals, MAX_PER_IP_PER_HOUR } from "@/lib/spam";

const HOUR_MS = 60 * 60 * 1000;

/**
 * Runs on the server when a customer submits the contact form.
 * Server actions are public endpoints, so the input is always re-validated
 * here — the browser's own checks are only for convenience.
 */
export async function submitInquiry(
  _previous: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  // Bots get the normal "thanks" message but nothing is saved, so they
  // can't tell they were caught and try something else.
  const spam = checkSpamSignals(formData);
  if (spam !== "ok") {
    log("warn", "inquiry.spam_blocked", { reason: spam });
    return { status: "success" };
  }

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
    const db = getDb();
    const ipHash = hashIp(clientIp(await headers()), process.env.AUTH_SECRET ?? "");

    // A real person who hits this gets a clear message (unlike bots above).
    const recent = await db.inquiry.count({
      where: { ipHash, createdAt: { gte: new Date(Date.now() - HOUR_MS) } },
    });
    if (recent >= MAX_PER_IP_PER_HOUR) {
      log("warn", "inquiry.rate_limited", { recent });
      return {
        status: "error",
        message: "You've sent several messages in the last hour. Please wait a while and try again.",
        fieldErrors: {},
        values: parsed.data,
      };
    }

    // Status defaults to NEW in the database schema.
    const inquiry = await db.inquiry.create({
      data: { ...parsed.data, ipHash },
      select: { id: true },
    });
    log("info", "inquiry.created", { inquiryId: inquiry.id });

    // Analyse it with AI *after* the customer gets their response, so they
    // never wait on (or see an error from) the AI. Failures are logged inside;
    // the owner can retry from the dashboard.
    if (isAiConfigured()) {
      after(() => runInquiryAnalysis(inquiry.id, false).catch(() => {}));
    }
  } catch (error) {
    log("error", "inquiry.save_failed", { error: errorMessage(error) });
    return {
      status: "error",
      message: "Sorry, something went wrong on our side. Please try again in a moment.",
      fieldErrors: {},
      values: parsed.data,
    };
  }

  return { status: "success" };
}
