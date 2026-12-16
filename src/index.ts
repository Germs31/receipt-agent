import { readFile } from "node:fs/promises";
import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { isReceipt, reviewReceipt } from "./receipt.js";

const image = await readFile("receipts/private/receipt-agent-test.jpeg");
const base64Image = image.toString("base64");

const client = new Anthropic();

const anthropicModel = process.env.ANTHROPIC_MODEL;

if (!anthropicModel) {
    throw new Error("ANTHROPIC_MODEL is missing")
}

const response = await client.messages.create({
    model:anthropicModel,
    max_tokens: 500,
    messages: [
        {
            role: "user",
            content: [
                {
                    type: "image",
                    source: {
                        type: "base64",
                        media_type: "image/jpeg",
                        data: base64Image
                    }
                },
                {
                    type: "text",
                    text: "Read this receipt and return a JSON object with merchant, date, and total. Return each value as a string, or null if it cannot be read. Use YYYY-MM-DD for the date only if unambiguous; otherwise use null. Return total as digits with a decimal point, without a currency symbol or thousands separators. Return only the JSON object. Do not use Markdown or code fences."
                }
            ]
        }
    ]
})

const responseToLoop = response.content

for (const block of responseToLoop) {
    if(block.type === "text") {
        try{
            const parsed: unknown = JSON.parse(block.text);
            if (isReceipt(parsed)) {
                const reviewReasons = reviewReceipt(parsed);
                console.log({ ...parsed, needsReview: reviewReasons.length > 0, reviewReasons });
            } else {
                console.error("Claude's response did not match the receipt format.");
                process.exitCode = 1;
            }
        }catch {
            console.error("Claude's response was not valid JSON.");
            process.exitCode = 1;
        }
    }
}


