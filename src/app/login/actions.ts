"use server";

import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/auth/password";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { createSession, deleteSession, isAuthConfigured } from "@/lib/auth/session";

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
  if (!correct) {
    return { error: "That password isn't right." };
  }

  await createSession();
  redirect(safeRedirectPath(formData.get("from")));
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
