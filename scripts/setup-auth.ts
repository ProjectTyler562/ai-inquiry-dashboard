/**
 * Sets up owner login: run `npm run auth:setup`.
 * Asks for a password (hidden as you type) and writes two lines to .env:
 *   AUTH_SECRET         – a random key that signs the login cookie
 *   OWNER_PASSWORD_HASH – the password, hashed (the password itself is never saved)
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { hashPassword } from "../src/lib/auth/password";

const MIN_LENGTH = 10;

// One reader for the whole script. (Opening a new one per question can lose
// the second answer, so the script would quietly finish without saving.)
let muted = false;
const rl = createInterface({
  input: process.stdin,
  output: new Writable({
    write(chunk, _encoding, callback) {
      if (!muted) process.stdout.write(chunk);
      callback();
    },
  }),
  terminal: true,
});

// Lines are queued as they arrive, so none is lost between the two questions.
const lines = rl[Symbol.asyncIterator]();

/** Asks a question without showing what's typed. */
async function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  muted = true;
  const { value, done } = await lines.next();
  muted = false;
  process.stdout.write("\n");
  if (done) throw new Error("Input ended before a password was typed.");
  return value;
}

/** Replaces `KEY=...` in the .env text, or adds it at the end. */
function setEnvValue(env: string, key: string, value: string): string {
  const line = `${key}="${value}"`;
  const pattern = new RegExp(`^${key}=.*$`, "m");
  return pattern.test(env) ? env.replace(pattern, line) : `${env.trimEnd()}\n\n${line}\n`;
}

async function main() {
  const password = await askHidden(`Choose an owner password (at least ${MIN_LENGTH} characters): `);
  if (password.length < MIN_LENGTH) {
    console.error(`That's too short. Use at least ${MIN_LENGTH} characters.`);
    process.exit(1);
  }
  if ((await askHidden("Type it again: ")) !== password) {
    console.error("The two passwords didn't match. Nothing was changed.");
    process.exit(1);
  }
  rl.close();

  let env = existsSync(".env") ? readFileSync(".env", "utf8") : "";
  // Keep an existing secret, so changing the password doesn't need a new one.
  if (!/^AUTH_SECRET=".+"$/m.test(env)) {
    env = setEnvValue(env, "AUTH_SECRET", randomBytes(32).toString("base64url"));
  }
  env = setEnvValue(env, "OWNER_PASSWORD_HASH", await hashPassword(password));
  writeFileSync(".env", env);

  console.log("Owner login is set up in .env. Restart the dev server to use it.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  console.error("Nothing was changed.");
  process.exit(1);
});
