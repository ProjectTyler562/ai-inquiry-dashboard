import { NextResponse, type NextRequest } from "next/server";
import { readSessionToken, SESSION_COOKIE } from "@/lib/auth/session-token";

/**
 * Runs before every /dashboard request and sends visitors who aren't signed in
 * (as the owner or as a demo visitor) to the login page. This is only the
 * first line of defence: each dashboard page and server action checks the
 * session again with requireViewer().
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (await readSessionToken(token, process.env.AUTH_SECRET)) {
    return NextResponse.next();
  }

  const login = new URL("/login", request.url);
  // Remember where they were going, so login can send them back there.
  login.searchParams.set("from", request.nextUrl.pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
