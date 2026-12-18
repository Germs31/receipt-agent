# Receipt Agent

A TypeScript learning project for turning receipt images into reviewable expense drafts and measuring extraction accuracy.

## Setup

Install Node.js LTS and run `npm install`. Run `npm run typecheck` to check types and `npm run build` to compile it.

Copy `.env.example` to `.env` and add an Anthropic API key and model ID. Never commit real keys or private receipts.

Run `npm run dev -- path/to/receipt.jpg` with a JPEG or PNG image. You can drag an image into the terminal after typing `npm run dev -- ` to insert its path. API calls may incur charges.

## Roadmap

1. Set up TypeScript, dependencies, and version control.
2. Send a receipt image to Claude and inspect the response.
3. Extract structured fields and flag missing information.
4. Validate arithmetic and build a reviewable draft.
5. Evaluate results against labeled receipt images.
6. Document results and prepare the project for a public portfolio.

The current version extracts a small set of fields and flags format issues for review.
