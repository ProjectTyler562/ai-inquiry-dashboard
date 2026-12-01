import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";
import { safeRedirectPath } from "./redirect";
import { createSessionToken, isValidSessionToken } from "./session-token";

const SECRET = "test-secret-that-is-long-enough-for-hs256";

describe("password hashing", () => {
  it("accepts the right password and rejects a wrong one", async () => {
    const stored = await hashPassword("correct horse battery");
    expect(stored).toMatch(/^scrypt:[\w-]+:[\w-]+$/);
    expect(await verifyPassword("correct horse battery", stored)).toBe(true);
    expect(await verifyPassword("correct horse batterY", stored)).toBe(false);
  });

  it("gives the same password a different hash each time (random salt)", async () => {
    expect(await hashPassword("same password")).not.toBe(await hashPassword("same password"));
  });

  it("returns false instead of throwing for a malformed hash", async () => {
    expect(await verifyPassword("anything", "")).toBe(false);
    expect(await verifyPassword("anything", "plain-text-password")).toBe(false);
    expect(await verifyPassword("anything", "scrypt:abc:short")).toBe(false);
  });
});

describe("session tokens", () => {
  it("accepts a token it signed", async () => {
    const token = await createSessionToken(SECRET);
    expect(await isValidSessionToken(token, SECRET)).toBe(true);
  });

  it("rejects missing values, other secrets and tampered tokens", async () => {
    const token = await createSessionToken(SECRET);
    expect(await isValidSessionToken(undefined, SECRET)).toBe(false);
    expect(await isValidSessionToken(token, undefined)).toBe(false);
    expect(await isValidSessionToken(token, "a-different-secret-entirely-123")).toBe(false);
    expect(await isValidSessionToken(token.slice(0, -2) + "xx", SECRET)).toBe(false);
  });

  it("rejects an expired token", async () => {
    const expired = await new SignJWT({ role: "owner" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt(Math.floor(Date.now() / 1000) - 3600)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(new TextEncoder().encode(SECRET));
    expect(await isValidSessionToken(expired, SECRET)).toBe(false);
  });

  it("rejects a validly signed token without the owner role", async () => {
    const visitor = await new SignJWT({ role: "visitor" })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(SECRET));
    expect(await isValidSessionToken(visitor, SECRET)).toBe(false);
  });
});

describe("safeRedirectPath", () => {
  it("keeps dashboard paths", () => {
    expect(safeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(safeRedirectPath("/dashboard/cmx3xh5qq00098866l25uu8cl")).toBe(
      "/dashboard/cmx3xh5qq00098866l25uu8cl",
    );
  });

  it("falls back to /dashboard for anything else", () => {
    for (const bad of [null, undefined, "", "/", "https://evil.example", "//evil.example", "/dashboard.evil", "/dashboard//evil.example", "/admin"]) {
      expect(safeRedirectPath(bad)).toBe("/dashboard");
    }
  });
});
