import { statusSchema, type InquiryStatus } from "./status";

/** What the owner is currently looking for on the dashboard. */
export type DashboardFilters = {
  /** Free-text search, or "" for no search. */
  q: string;
  /** Only show this status, or null for all statuses. */
  status: InquiryStatus | null;
};

type SearchParams = { [key: string]: string | string[] | undefined };

const MAX_SEARCH_LENGTH = 100;

/** URL values can be repeated (?q=a&q=b), so take the first one. */
function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/**
 * Turns the URL's query string into safe filter values.
 * Anything unexpected (unknown status, huge search text) is ignored
 * rather than causing an error, because anyone can edit a URL.
 */
export function parseDashboardFilters(searchParams: SearchParams): DashboardFilters {
  const q = first(searchParams.q).trim().slice(0, MAX_SEARCH_LENGTH);
  const status = statusSchema.safeParse(first(searchParams.status));
  return { q, status: status.success ? status.data : null };
}

/** Builds a dashboard link that keeps the given filters in the URL. */
export function dashboardHref({ q, status }: DashboardFilters): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}
