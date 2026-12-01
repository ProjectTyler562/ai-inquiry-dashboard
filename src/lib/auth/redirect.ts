/**
 * Where to go after login. Only dashboard pages are allowed, so a link like
 * /login?from=https://evil.example can't send the owner to another site.
 */
export function safeRedirectPath(from: unknown): string {
  if (typeof from === "string" && /^\/dashboard(\/[\w-]*)*$/.test(from)) {
    return from;
  }
  return "/dashboard";
}
