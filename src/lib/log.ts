/**
 * Structured logging: every log line is one JSON object, e.g.
 *   {"level":"info","event":"inquiry.created","time":"...","inquiryId":"..."}
 * Vercel's log viewer (and most log tools) can search and filter these by field.
 *
 * Rule: never log customer data (names, emails, messages) or secrets.
 * Log ids, counts, timings and error messages instead.
 */
type Level = "info" | "warn" | "error";
type Fields = Record<string, string | number | boolean | null | undefined>;

export function log(level: Level, event: string, fields: Fields = {}): void {
  const line = JSON.stringify({ level, event, time: new Date().toISOString(), ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

/** A short, safe description of anything that was thrown. */
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
