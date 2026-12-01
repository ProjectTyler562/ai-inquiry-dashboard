import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import { DraftError, draftReply } from "./draft-reply";

const inquiry = {
  name: "Maria",
  subject: "Birthday cake for Saturday",
  message: "Could you make a chocolate cake for 20 people this Saturday? What would it cost?",
};

const business = {
  name: "Test Bakery",
  ownerName: "Sam",
  facts: ["Custom cakes need 5 days' notice."],
};

/** A stand-in for the Claude client: returns a canned reply, makes no network call. */
function fakeClient(reply: { stop_reason: string; content: unknown[] }) {
  const create = vi.fn().mockResolvedValue(reply);
  return { client: { messages: { create } } as unknown as Anthropic, create };
}

describe("draftReply", () => {
  it("returns only the text of Claude's reply", async () => {
    const { client, create } = fakeClient({
      stop_reason: "end_turn",
      content: [
        { type: "thinking", thinking: "Saturday is too soon for a custom cake..." },
        { type: "text", text: "\nHi Maria,\n\nThanks for thinking of us! [price]\n\nBest wishes,\nSam\n" },
      ],
    });

    const draft = await draftReply(client, "test-model", inquiry, business);

    expect(draft).toBe("Hi Maria,\n\nThanks for thinking of us! [price]\n\nBest wishes,\nSam");
    const request = create.mock.calls[0][0];
    expect(request.model).toBe("test-model");
    expect(request.messages[0].content).toContain(inquiry.message);
    // The business facts are what stop Claude from inventing policies.
    expect(request.system).toContain("Custom cakes need 5 days' notice.");
    expect(request.system).toContain("Test Bakery");
  });

  it("explains a refusal", async () => {
    const { client } = fakeClient({ stop_reason: "refusal", content: [] });
    await expect(draftReply(client, "m", inquiry, business)).rejects.toThrow(DraftError);
  });

  it("reports a cut-off draft", async () => {
    const { client } = fakeClient({
      stop_reason: "max_tokens",
      content: [{ type: "text", text: "Hi Maria, thanks for" }],
    });
    await expect(draftReply(client, "m", inquiry, business)).rejects.toThrow(/cut off/);
  });

  it("reports an empty draft", async () => {
    const { client } = fakeClient({ stop_reason: "end_turn", content: [{ type: "text", text: "  " }] });
    await expect(draftReply(client, "m", inquiry, business)).rejects.toThrow(/empty/);
  });
});
