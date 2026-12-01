import Anthropic from "@anthropic-ai/sdk";

/**
 * Turns an error from the Claude SDK into a sentence the owner can act on.
 * Returns null for errors that didn't come from the API.
 */
export function describeApiError(error: unknown): string | null {
  if (error instanceof Anthropic.AuthenticationError) {
    return "The Claude API key was rejected. Check ANTHROPIC_API_KEY in .env.";
  }
  if (error instanceof Anthropic.RateLimitError) {
    return "Too many AI requests right now. Please wait a minute and try again.";
  }
  if (error instanceof Anthropic.APIError) {
    return "The AI service had a problem. Please try again in a moment.";
  }
  return null;
}
