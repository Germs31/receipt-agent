import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export async function loadReceiptImage(path: string | undefined): Promise<{
  mediaType: "image/jpeg" | "image/png";
  base64: string;
}> {
  if (!path) {
    throw new Error("Provide an image path: npm run dev -- path/to/receipt.jpg");
  }

  const extension = extname(path).toLowerCase();
  let mediaType: "image/jpeg" | "image/png";

  if (extension === ".jpg" || extension === ".jpeg") {
    mediaType = "image/jpeg";
  } else if (extension === ".png") {
    mediaType = "image/png";
  } else {
    throw new Error("Unsupported image type. Use a JPEG or PNG file.");
  }

  let image: Buffer;
  try {
    image = await readFile(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error(`Image file not found: ${path}`);
    }
    throw error;
  }

  // Image formats have recognizable bytes at the beginning of the file.
  const expectedSignature = mediaType === "image/jpeg" ? JPEG_SIGNATURE : PNG_SIGNATURE;
  const actualSignature = image.subarray(0, expectedSignature.length);

  if (!actualSignature.equals(expectedSignature)) {
    throw new Error("Image contents do not match the file extension.");
  }

  return { mediaType, base64: image.toString("base64") };
}
