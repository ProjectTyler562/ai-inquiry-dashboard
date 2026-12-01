import { describe, expect, it } from "vitest";
import { clientIp, hashIp } from "./ip";
import { checkSpamSignals, HONEYPOT_FIELD, MIN_FILL_MS, STARTED_AT_FIELD } from "./spam";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const NOW = 1_800_000_000_000;

describe("checkSpamSignals", () => {
  it("lets a normal submission through", () => {
    const data = form({ [STARTED_AT_FIELD]: String(NOW - 30_000), [HONEYPOT_FIELD]: "" });
    expect(checkSpamSignals(data, NOW)).toBe("ok");
  });

  it("catches a filled-in honeypot", () => {
    const data = form({ [STARTED_AT_FIELD]: String(NOW - 30_000), [HONEYPOT_FIELD]: "spam.biz" });
    expect(checkSpamSignals(data, NOW)).toBe("honeypot");
  });

  it("catches a form sent faster than a person could type", () => {
    const data = form({ [STARTED_AT_FIELD]: String(NOW - (MIN_FILL_MS - 1)) });
    expect(checkSpamSignals(data, NOW)).toBe("too_fast");
  });

  it("allows a missing start time (JavaScript turned off)", () => {
    expect(checkSpamSignals(form({}), NOW)).toBe("ok");
  });
});

describe("clientIp", () => {
  it("takes the first address from x-forwarded-for", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" });
    expect(clientIp(headers)).toBe("203.0.113.7");
  });

  it("falls back to 'unknown'", () => {
    expect(clientIp(new Headers())).toBe("unknown");
  });
});

describe("hashIp", () => {
  it("is stable, hides the IP and depends on the secret", () => {
    const hash = hashIp("203.0.113.7", "secret-a");
    expect(hash).toBe(hashIp("203.0.113.7", "secret-a"));
    expect(hash).not.toContain("203.0.113.7");
    expect(hash).toHaveLength(64);
    expect(hashIp("203.0.113.7", "secret-b")).not.toBe(hash);
  });
});
