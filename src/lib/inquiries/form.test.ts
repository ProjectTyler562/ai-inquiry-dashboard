import { describe, expect, it } from "vitest";
import { parseInquiryForm } from "./form";

function formData(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const valid = {
  name: "Sam Rivera",
  email: "Sam@Example.com ",
  subject: "Opening hours",
  message: "Are you open on public holidays?",
};

describe("parseInquiryForm", () => {
  it("returns cleaned data for a valid submission", () => {
    const result = parseInquiryForm(formData(valid));
    expect(result).toEqual({
      ok: true,
      data: { ...valid, email: "sam@example.com" },
    });
  });

  it("returns one message per invalid field and keeps what was typed", () => {
    const result = parseInquiryForm(formData({ ...valid, email: "not-an-email", message: "Hi" }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.fieldErrors).toEqual({
      email: "Please enter a valid email address.",
      message: "Message must be at least 10 characters.",
    });
    expect(result.values.email).toBe("not-an-email");
    expect(result.values.name).toBe("Sam Rivera");
  });

  it("treats missing fields as empty instead of crashing", () => {
    const result = parseInquiryForm(new FormData());
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.fieldErrors).sort()).toEqual(["email", "message", "name", "subject"]);
    expect(result.values).toEqual({ name: "", email: "", subject: "", message: "" });
  });

  it("ignores extra fields that aren't part of the form", () => {
    const result = parseInquiryForm(formData({ ...valid, status: "COMPLETED", id: "hack" }));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data).not.toHaveProperty("status");
    expect(result.data).not.toHaveProperty("id");
  });
});
