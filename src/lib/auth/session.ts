import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, isValidSessionToken, SESSION_DAYS } from "./session-token";

export const SESSION_COOKIE = "owner_session";

/** True when .env has both values owner login needs. */
export function isAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET && process.env.OWNER_PASSWORD_HASH);
}

/** Signs the owner in by setting the session cookie. */
export async function createSession(): Promise<void> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(secret), {
    httpOnly: true, // page JavaScript can't read it
    secure: process.env.NODE_ENV === "production", // HTTPS only once deployed
    sameSite: "lax", // not sent with requests other sites start
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isOwnerSignedIn(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return isValidSessionToken(token, process.env.AUTH_SECRET);
}

/**
 * The one check every owner-only page and server action calls first.
 * Sends anyone who isn't signed in to the login page.
 */
export async function requireOwner(): Promise<void> {
  if (!(await isOwnerSignedIn())) redirect("/login");
}
