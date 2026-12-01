import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";
import { safeRedirectPath } from "./redirect";
import { createSessionToken, readSessionToken } from "./session-token";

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
  it("reads back the role it signed", async () => {
    expect(await readSessionToken(await createSessionToken(SECRET, "owner"), SECRET)).toBe("owner");
    expect(await readSessionToken(await createSessionToken(SECRET, "demo"), SECRET)).toBe("demo");
  });

  it("rejects missing values, other secrets and tampered tokens", async () => {
    const token = await createSessionToken(SECRET, "owner");
    expect(await readSessionToken(undefined, SECRET)).toBeNull();
    expect(await readSessionToken(token, undefined)).toBeNull();
    expect(await readSessionToken(token, "a-different-secret-entirely-123")).toBeNull();
    expect(await readSessionToken(token.slice(0, -2) + "xx", SECRET)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const expired = await new SignJWT({ role: "owner" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt(Math.floor(Date.now() / 1000) - 3600)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(new TextEncoder().encode(SECRET));
    expect(await readSessionToken(expired, SECRET)).toBeNull();
  });

  it("rejects a validly signed token with an unknown role", async () => {
    const visitor = await new SignJWT({ role: "visitor" })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(SECRET));
    expect(await readSessionToken(visitor, SECRET)).toBeNull();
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
