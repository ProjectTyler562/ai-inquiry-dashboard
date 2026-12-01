import { SignJWT, jwtVerify } from "jose";

/** How long the owner stays signed in. */
export const SESSION_DAYS = 7;

/**
 * The session is a small signed token (a JWT) kept in a cookie. The signature
 * uses AUTH_SECRET, so nobody can make or change a token without knowing it.
 * Kept free of Next.js imports so the proxy and the tests can use it too.
 */
export async function createSessionToken(secret: string): Promise<string> {
  return new SignJWT({ role: "owner" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(new TextEncoder().encode(secret));
}

/** True if the token is genuine, unexpired and belongs to the owner. */
export async function isValidSessionToken(
  token: string | undefined,
  secret: string | undefined,
): Promise<boolean> {
  if (!token || !secret) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
    });
    return payload.role === "owner";
  } catch {
    // Expired, tampered with, or signed with a different secret.
    return false;
  }
}
