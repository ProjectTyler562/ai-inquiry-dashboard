/**
 * Cheap spam defences for the public contact form. None needs a CAPTCHA:
 *
 * 1. Honeypot: a hidden "website" field people never see, so never fill in.
 *    Simple bots fill in every field they find.
 * 2. Fill time: the form records when it was opened. Nobody types a real
 *    message in under a few seconds; scripts do.
 * 3. Rate limit: at most a few messages per hour from one IP address
 *    (checked in the server action, with the helpers in ip.ts).
 */

/** Name of the hidden honeypot field. */
export const HONEYPOT_FIELD = "website";
/** Name of the hidden field holding when the form was opened (ms since 1970). */
export const STARTED_AT_FIELD = "startedAt";

/** Faster than this is treated as a bot. */
export const MIN_FILL_MS = 3_000;
/** Messages allowed from one IP address per hour. */
export const MAX_PER_IP_PER_HOUR = 5;

export type SpamVerdict = "ok" | "honeypot" | "too_fast";

export function checkSpamSignals(formData: FormData, now: number = Date.now()): SpamVerdict {
  const honeypot = formData.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot.trim() !== "") return "honeypot";

  // The field is filled in by the page's JavaScript. If it's missing (JavaScript
  // turned off), let the message through: the other checks still apply.
  const startedAt = Number(formData.get(STARTED_AT_FIELD));
  if (startedAt > 0 && now - startedAt < MIN_FILL_MS) return "too_fast";

  return "ok";
}

