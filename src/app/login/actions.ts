"use server";

import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/auth/password";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { createSession, deleteSession, isAuthConfigured } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { resetDemoDataIfStale } from "@/lib/demo/reset";
import { log } from "@/lib/log";

export type LoginState = { error: string | null };

/** Checks the owner password and, if it's right, signs the owner in. */
export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  if (!isAuthConfigured()) {
    return { error: "Owner login isn't set up yet. Run npm run auth:setup, then restart the server." };
  }

  const password = formData.get("password");
  const correct =
    typeof password === "string" &&
    (await verifyPassword(password, process.env.OWNER_PASSWORD_HASH!));
  log(correct ? "info" : "warn", "auth.login", { ok: correct });
  if (!correct) {
    return { error: "That password isn't right." };
  }

  await createSession("owner");
  redirect(safeRedirectPath(formData.get("from")));
}

/**
 * "Try the demo": signs the visitor in to a demo session (no password) that
 * only shows made-up inquiries, refreshing the sample data if it's stale.
 */
export async function startDemo(): Promise<void> {
  const reset = await resetDemoDataIfStale(getDb());
  await createSession("demo");
  log("info", "auth.demo_started", { reset });
  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/");
}
