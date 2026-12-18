import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFile } from "node:fs/promises";
import { loadReceiptImage } from "../src/image.js";

vi.mock("node:fs/promises", () => ({ readFile: vi.fn() }));
const readFileMock = vi.mocked(readFile);

describe("loadReceiptImage", () => {
  beforeEach(() => vi.resetAllMocks());

  it("loads a PNG and reports its media type", async () => {
    const image = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    readFileMock.mockResolvedValue(image);
    await expect(loadReceiptImage("receipt.PNG")).resolves.toEqual({
      mediaType: "image/png", base64: image.toString("base64"),
    });
  });

  it("rejects missing paths, unsupported files and mismatched image contents", async () => {
    await expect(loadReceiptImage(undefined)).rejects.toThrow("Provide an image path");
    await expect(loadReceiptImage("receipt.pdf")).rejects.toThrow("Unsupported image type");
    readFileMock.mockResolvedValue(Buffer.from("not a JPEG"));
    await expect(loadReceiptImage("receipt.jpg")).rejects.toThrow("do not match");
  });

  it("reports missing image files", async () => {
    readFileMock.mockRejectedValue(Object.assign(new Error("missing"), { code: "ENOENT" }));
    await expect(loadReceiptImage("missing.jpg")).rejects.toThrow("Image file not found");
  });
});
