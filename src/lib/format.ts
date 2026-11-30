const dateTimeFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** e.g. "Nov 30, 2026, 4:15 PM" */
export function formatDateTime(date: Date): string {
  return dateTimeFormat.format(date);
}
