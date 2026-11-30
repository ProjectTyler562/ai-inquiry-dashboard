import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import { AnalysisError, analysisSchema, analyzeInquiry } from "./analyze";

const inquiry = {
  name: "Sofia",
  subject: "Nut allergy question",
  message: "Does the carrot cake contain walnuts? My son is allergic. Party is tomorrow!",
};

/** A stand-in for the Claude client: returns a canned reply, makes no network call. */
function fakeClient(reply: { stop_reason: string; parsed_output: unknown }) {
  const parse = vi.fn().mockResolvedValue(reply);
  return { client: { messages: { parse } } as unknown as Anthropic, parse };
}

describe("analyzeInquiry", () => {
  it("returns Claude's structured answer", async () => {
    const { client, parse } = fakeClient({
      stop_reason: "end_turn",
      parsed_output: {
        summary: "  Sofia asks if the carrot cake has walnuts; her son is allergic.  ",
        category: "SUPPORT",
        priority: "URGENT",
      },
    });

    const result = await analyzeInquiry(client, "test-model", inquiry);

    expect(result).toEqual({
      summary: "Sofia asks if the carrot cake has walnuts; her son is allergic.",
      category: "SUPPORT",
      priority: "URGENT",
    });
    const request = parse.mock.calls[0][0];
    expect(request.model).toBe("test-model");
    expect(request.messages[0].content).toContain(inquiry.message);
  });

  it("explains a refusal instead of saving nothing", async () => {
    const { client } = fakeClient({ stop_reason: "refusal", parsed_output: null });
    await expect(analyzeInquiry(client, "m", inquiry)).rejects.toThrow(AnalysisError);
  });

  it("reports a cut-off answer", async () => {
    const { client } = fakeClient({ stop_reason: "max_tokens", parsed_output: null });
    await expect(analyzeInquiry(client, "m", inquiry)).rejects.toThrow(/cut off/);
  });

  it("reports an answer it couldn't read", async () => {
    const { client } = fakeClient({ stop_reason: "end_turn", parsed_output: null });
    await expect(analyzeInquiry(client, "m", inquiry)).rejects.toThrow(/expected format/);
  });
});

describe("analysisSchema", () => {
  it("only allows the database's categories and priorities", () => {
    const ok = { summary: "x", category: "BILLING", priority: "HIGH" };
    expect(analysisSchema.safeParse(ok).success).toBe(true);
    expect(analysisSchema.safeParse({ ...ok, category: "SPAM" }).success).toBe(false);
    expect(analysisSchema.safeParse({ ...ok, priority: "CRITICAL" }).success).toBe(false);
  });
});
