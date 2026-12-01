import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSessionToken,
  readSessionToken,
  SESSION_COOKIE,
  SESSION_SECONDS,
  type Role,
} from "./session-token";

/** True when .env has both values owner login needs. */
export function isAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET && process.env.OWNER_PASSWORD_HASH);
}

/** Signs someone in (as the owner or a demo visitor) by setting the session cookie. */
export async function createSession(role: Role): Promise<void> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(secret, role), {
    httpOnly: true, // page JavaScript can't read it
    secure: process.env.NODE_ENV === "production", // HTTPS only once deployed
    sameSite: "lax", // not sent with requests other sites start
    path: "/",
    maxAge: SESSION_SECONDS[role],
  });
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Who is viewing the dashboard. */
export type Viewer = { role: Role; isDemo: boolean };

/** The signed-in viewer, or null if nobody is signed in. */
export async function getViewer(): Promise<Viewer | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const role = await readSessionToken(token, process.env.AUTH_SECRET);
  return role && { role, isDemo: role === "demo" };
}

/**
 * The one check every dashboard page and server action calls first.
 * Sends anyone who isn't signed in to the login page. Everything after it
 * uses `viewer.isDemo` so demo visitors only ever touch demo inquiries.
 */
export async function requireViewer(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return viewer;
}
