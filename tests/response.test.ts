import { describe, expect, it } from "vitest";
import type { Message } from "@anthropic-ai/sdk/resources/messages";
import { parseReceiptResponse } from "../src/response.js";

type Response = Pick<Message, "content" | "stop_reason">;
const textResponse = (text: string): Response => ({
  stop_reason: "end_turn",
  content: [{ type: "text", text, citations: null }],
});

describe("parseReceiptResponse", () => {
  it("returns a reviewed receipt for valid JSON", () => {
    expect(parseReceiptResponse(textResponse('{"merchant":"Cafe","date":null,"total":"3.00"}')))
      .toMatchObject({ merchant: "Cafe", needsReview: true });
  });

  it("rejects invalid JSON and invalid receipt shapes", () => {
    expect(() => parseReceiptResponse(textResponse("not JSON"))).toThrow("not valid JSON");
    expect(() => parseReceiptResponse(textResponse('{}'))).toThrow("receipt format");
  });

  it("rejects incomplete or missing responses", () => {
    expect(() => parseReceiptResponse({ content: [], stop_reason: "end_turn" })).toThrow("one text block");
    expect(() => parseReceiptResponse({ ...textResponse('{}'), stop_reason: "max_tokens" })).toThrow("did not finish");
  });
});
