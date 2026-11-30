import { describe, expect, it } from "vitest";
import { INQUIRY_STATUSES, STATUS_LABELS, statusSchema } from "./status";

describe("statusSchema", () => {
  it("accepts every real status", () => {
    for (const status of INQUIRY_STATUSES) {
      expect(statusSchema.parse(status)).toBe(status);
    }
  });

  it("rejects anything else", () => {
    for (const value of ["", "DONE", "completed", null, 1]) {
      expect(statusSchema.safeParse(value).success).toBe(false);
    }
  });

  it("has a label for every status", () => {
    expect(Object.keys(STATUS_LABELS).sort()).toEqual([...INQUIRY_STATUSES].sort());
  });
});
