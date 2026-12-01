import { createHash } from "node:crypto";

/**
 * The visitor's IP address from the request headers. On Vercel, the platform
 * sets x-forwarded-for itself, so its first entry is the real client address.
 */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip") || "unknown";
}

/**
 * A one-way hash of the IP, so the database can count messages per sender
 * without storing anyone's IP address. The secret stops anyone who sees the
 * database from guessing IPs back by hashing every possible address.
 */
export function hashIp(ip: string, secret: string): string {
  return createHash("sha256").update(`${secret}:${ip}`).digest("hex");
}
