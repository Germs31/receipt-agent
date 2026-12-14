import { readFile } from "node:fs/promises";
import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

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
                    text: "Read this receipt and tell me the merchant, data and total."
                }
            ]
        }
    ]
})

console.log(response.content)


