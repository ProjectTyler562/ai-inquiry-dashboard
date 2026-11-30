import "server-only";

import Anthropic from "@anthropic-ai/sdk";

/** The one place the Claude model is chosen. Change it here to try another model. */
export const AI_MODEL = "claude-opus-5-5";

/** True when an API key is set, so the app can hide AI features instead of failing. */
export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | undefined;

/**
 * Returns the shared Claude client, creating it on first use.
 * Created lazily (like the database client) so building the app needs no API key.
 */
export function getAiClient(): Anthropic {
  if (!isAiConfigured()) {
    throw new Error("ANTHROPIC_API_KEY is not set. Add it to .env to turn on AI features.");
  }
  // The SDK reads ANTHROPIC_API_KEY from the environment by itself.
  client ??= new Anthropic();
  return client;
}
