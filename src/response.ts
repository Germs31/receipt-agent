import type { Message } from "@anthropic-ai/sdk/resources/messages";
import { isReceipt, reviewReceipt, type Receipt } from "./receipt.js";

export function parseReceiptResponse(response: Pick<Message, "content" | "stop_reason">): Receipt & {
  needsReview: boolean;
  reviewReasons: string[];
} {
  if (response.stop_reason !== "end_turn") {
    throw new Error(`Claude did not finish the response (stop reason: ${response.stop_reason}).`);
  }

  const textBlocks = response.content.filter((block) => block.type === "text");

  if (textBlocks.length !== 1) {
    throw new Error(`Expected one text block, received ${textBlocks.length}.`);
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(textBlocks[0].text);
  } catch {
    throw new Error("Claude's response was not valid JSON.");
  }

  if (!isReceipt(parsed)) {
    throw new Error("Claude's response did not match the receipt format.");
  }

  const reviewReasons = reviewReceipt(parsed);
  
  return { ...parsed, needsReview: reviewReasons.length > 0, reviewReasons };
}
