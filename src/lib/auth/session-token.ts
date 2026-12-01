import { SignJWT, jwtVerify } from "jose";

/**
 * Who a session belongs to:
 * - "owner": the business owner, who sees real inquiries.
 * - "demo": a visitor trying the public demo, who only sees made-up ones.
 */
export type Role = "owner" | "demo";

/** Name of the cookie that holds the session token. */
export const SESSION_COOKIE = "dashboard_session";

/** How long each kind of session lasts, in seconds. */
export const SESSION_SECONDS: Record<Role, number> = {
  owner: 7 * 24 * 60 * 60, // a week
  demo: 2 * 60 * 60, // two hours
};

/**
 * The session is a small signed token (a JWT) kept in a cookie. The signature
 * uses AUTH_SECRET, so nobody can make or change a token (or its role)
 * without knowing it.
 * Kept free of Next.js imports so the proxy and the tests can use it too.
 */
export async function createSessionToken(secret: string, role: Role): Promise<string> {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS[role]}s`)
    .sign(new TextEncoder().encode(secret));
}

/** The token's role if it's genuine and unexpired, otherwise null. */
export async function readSessionToken(
  token: string | undefined,
  secret: string | undefined,
): Promise<Role | null> {
  if (!token || !secret) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
    });
    return payload.role === "owner" || payload.role === "demo" ? payload.role : null;
  } catch {
    // Expired, tampered with, or signed with a different secret.
    return null;
  }
}
