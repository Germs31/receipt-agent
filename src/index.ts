import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { loadReceiptImage } from "./image.js";
import { parseReceiptResponse } from "./response.js";

async function main(): Promise<void> {
  const image = await loadReceiptImage(process.argv[2]);
  const client = new Anthropic();
  const anthropicModel = process.env.ANTHROPIC_MODEL;

  if (!anthropicModel) {
    throw new Error("ANTHROPIC_MODEL is missing");
  }

  const response = await client.messages.create({
    model: anthropicModel,
    max_tokens: 500,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: image.mediaType,
              data: image.base64,
            },
          },
          {
            type: "text",
            text: "Read this receipt and return a JSON object with merchant, date, and total. Return each value as a string, or null if it cannot be read. Use YYYY-MM-DD for the date only if unambiguous; otherwise use null. Return total as digits with a decimal point, without a currency symbol or thousands separators. Return only the JSON object. Do not use Markdown or code fences.",
          },
        ],
      },
    ],
  });

  console.log(parseReceiptResponse(response));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Could not process response.");
  process.exitCode = 1;
});
