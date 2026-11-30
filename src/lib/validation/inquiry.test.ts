import { describe, expect, it } from "vitest";
import { inquirySchema } from "./inquiry";

const valid = {
  name: "Jane Customer",
  email: "jane@example.com",
  subject: "Question about pricing",
  message: "Hi, do you offer discounts for annual plans?",
};

describe("inquirySchema", () => {
  it("accepts a valid inquiry", () => {
    expect(inquirySchema.safeParse(valid).success).toBe(true);
  });

  it("trims whitespace and lower-cases the email", () => {
    const result = inquirySchema.parse({
      ...valid,
      name: "  Jane Customer  ",
      email: "  Jane@Example.COM ",
    });
    expect(result.name).toBe("Jane Customer");
    expect(result.email).toBe("jane@example.com");
  });

  it("rejects an invalid email with a friendly message", () => {
    const result = inquirySchema.safeParse({ ...valid, email: "not-an-email" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Please enter a valid email address.");
  });

  it("rejects a message that is too short", () => {
    const result = inquirySchema.safeParse({ ...valid, message: "hi" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["message"]);
  });

  it("rejects a whitespace-only name", () => {
    expect(inquirySchema.safeParse({ ...valid, name: "     " }).success).toBe(false);
  });

  it("rejects a message over 5,000 characters", () => {
    const result = inquirySchema.safeParse({ ...valid, message: "a".repeat(5001) });
    expect(result.success).toBe(false);
  });
});
