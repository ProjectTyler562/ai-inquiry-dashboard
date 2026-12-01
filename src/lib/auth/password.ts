import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

const KEY_LENGTH = 64;

/**
 * Turns a password into "scrypt:<salt>:<hash>", safe to keep in .env.
 * scrypt is deliberately slow, so a leaked hash is hard to guess back into
 * the password. The random salt means two equal passwords get different hashes.
 * (":" is used as the separator because Next.js treats "$" in .env as a variable.)
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt:${salt.toString("base64url")}:${hash.toString("base64url")}`;
}

/** Checks a typed password against a stored hash. Never throws on bad input. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltText, hashText] = stored.split(":");
  if (scheme !== "scrypt" || !saltText || !hashText) return false;

  const expected = Buffer.from(hashText, "base64url");
  if (expected.length !== KEY_LENGTH) return false;
  const actual = await scryptAsync(password, Buffer.from(saltText, "base64url"), KEY_LENGTH);
  // Compares every byte, so the time taken doesn't hint at how close a guess was.
  return timingSafeEqual(actual, expected);
}
