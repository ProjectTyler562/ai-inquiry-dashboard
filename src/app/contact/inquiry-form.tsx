"use client";

import { useActionState, type FocusEvent } from "react";
import { submitInquiry } from "./actions";
import { initialInquiryFormState, type InquiryField } from "@/lib/inquiries/form";
import { HONEYPOT_FIELD, STARTED_AT_FIELD } from "@/lib/spam";

/**
 * Two hidden fields the server's spam checks read (see src/lib/spam.ts):
 * a honeypot people can't see or tab to, and when they started filling in
 * the form (set by `rememberStartTime` below, in the browser).
 */
function SpamTrapFields() {
  return (
    <>
      <input type="hidden" name={STARTED_AT_FIELD} defaultValue="" />
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="inquiry-website">Leave this field empty</label>
        <input id="inquiry-website" name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>
    </>
  );
}

/** Notes the time the first field gets focus. Focus events bubble up to the form. */
function rememberStartTime(event: FocusEvent<HTMLFormElement>) {
  const field = event.currentTarget.elements.namedItem(STARTED_AT_FIELD);
  if (field instanceof HTMLInputElement && !field.value) field.value = String(Date.now());
}

type FieldConfig = {
  name: InquiryField;
  label: string;
  type?: "text" | "email";
  autoComplete?: string;
  maxLength: number;
  multiline?: boolean;
  placeholder?: string;
};

// maxLength values match the limits in src/lib/validation/inquiry.ts.
const FIELDS: FieldConfig[] = [
  { name: "name", label: "Your name", autoComplete: "name", maxLength: 100 },
  { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "subject", label: "Subject", maxLength: 150, placeholder: "e.g. Question about pricing" },
  {
    name: "message",
    label: "Message",
    maxLength: 5000,
    multiline: true,
    placeholder: "Tell us how we can help…",
  },
];

const inputClasses =
  "w-full rounded-lg border bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none transition " +
  "placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 " +
  "dark:bg-zinc-900 dark:text-zinc-100";

export function InquiryForm() {
  const [state, formAction, pending] = useActionState(submitInquiry, initialInquiryFormState);

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950/40"
      >
        <h2 className="text-lg font-semibold text-emerald-900 dark:text-emerald-200">
          Thanks — we&apos;ve got your message.
        </h2>
        <p className="mt-2 text-emerald-800 dark:text-emerald-300">
          We&apos;ll reply to the email address you gave us as soon as we can.
        </p>
        {/* A full page load gives a fresh, empty form. */}
        <a
          href="/contact"
          className="mt-4 inline-block font-medium text-emerald-900 underline underline-offset-4 dark:text-emerald-200"
        >
          Send another inquiry
        </a>
      </div>
    );
  }

  const errors = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : {};

  return (
    <form action={formAction} onFocus={rememberStartTime} noValidate className="flex flex-col gap-5">
      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {state.message}
        </p>
      )}

      <SpamTrapFields />

      {FIELDS.map((field) => {
        const error = errors[field.name];
        const id = `inquiry-${field.name}`;
        const errorId = `${id}-error`;
        const common = {
          id,
          name: field.name,
          required: true,
          maxLength: field.maxLength,
          placeholder: field.placeholder,
          defaultValue: values[field.name] ?? "",
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? errorId : undefined,
          className: `${inputClasses} ${
            error ? "border-red-400 dark:border-red-700" : "border-zinc-300 dark:border-zinc-700"
          }`,
        };

        return (
          <div key={field.name} className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {field.label}
            </label>
            {field.multiline ? (
              <textarea {...common} rows={6} />
            ) : (
              <input {...common} type={field.type ?? "text"} autoComplete={field.autoComplete} />
            )}
            {error && (
              <p id={errorId} className="text-sm text-red-700 dark:text-red-400">
                {error}
              </p>
            )}
          </div>
        );
      })}

      <button
        type="submit"
        disabled={pending}
        className="mt-1 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}
