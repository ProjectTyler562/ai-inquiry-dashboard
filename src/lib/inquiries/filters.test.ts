import { describe, expect, it } from "vitest";
import { dashboardHref, parseDashboardFilters } from "./filters";

describe("parseDashboardFilters", () => {
  it("returns no filters for an empty URL", () => {
    expect(parseDashboardFilters({})).toEqual({ q: "", status: null });
  });

  it("reads a valid search and status", () => {
    expect(parseDashboardFilters({ q: "  refund ", status: "IN_PROGRESS" })).toEqual({
      q: "refund",
      status: "IN_PROGRESS",
    });
  });

  it("ignores an unknown status instead of failing", () => {
    expect(parseDashboardFilters({ status: "DELETED" }).status).toBeNull();
    expect(parseDashboardFilters({ status: "new" }).status).toBeNull();
  });

  it("uses the first value when a parameter is repeated", () => {
    expect(parseDashboardFilters({ q: ["first", "second"], status: ["COMPLETED", "NEW"] })).toEqual(
      { q: "first", status: "COMPLETED" },
    );
  });

  it("caps very long search text", () => {
    expect(parseDashboardFilters({ q: "a".repeat(500) }).q).toHaveLength(100);
  });
});

describe("dashboardHref", () => {
  it("links to the plain dashboard when there are no filters", () => {
    expect(dashboardHref({ q: "", status: null })).toBe("/dashboard");
  });

  it("keeps both filters and encodes the search text", () => {
    expect(dashboardHref({ q: "gift cards & more", status: "NEW" })).toBe(
      "/dashboard?q=gift+cards+%26+more&status=NEW",
    );
  });
});
