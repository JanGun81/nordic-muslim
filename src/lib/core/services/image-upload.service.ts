/**
 * Sparar uppladdade admin-bilder under public/images/uploads.
 * Ren fil-I/O – ingen Prisma.
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

export class ImageUploadServiceError extends Error {
  constructor(
    message: string,
    readonly code: "INVALID" | "TOO_LARGE" | "UNSUPPORTED",
  ) {
    super(message);
    this.name = "ImageUploadServiceError";
  }
}

const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

/** 5 MB */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const UPLOAD_PUBLIC_DIR = "images/uploads";

export function extensionForMime(mime: string): string | null {
  return ALLOWED_MIME[mime] ?? null;
}

export function sanitizeBaseName(filename: string): string {
  const base = path.basename(filename, path.extname(filename));
  return (
    base
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "bild"
  );
}

export function buildUploadFileName(originalName: string, mime: string): string {
  const ext = extensionForMime(mime);
  if (!ext) {
    throw new ImageUploadServiceError(
      "Tillåtna format: JPEG, PNG, WebP och GIF.",
      "UNSUPPORTED",
    );
  }
  const stamp = Date.now().toString(36);
  const rand = randomBytes(3).toString("hex");
  return `${sanitizeBaseName(originalName)}-${stamp}${rand}${ext}`;
}

export type SavedUpload = {
  /** Webbväg, t.ex. /images/uploads/foo-….jpg */
  imageUrl: string;
  absolutePath: string;
};

export class ImageUploadService {
  constructor(
    private readonly publicRoot = path.join(process.cwd(), "public"),
  ) {}

  async saveImage(input: {
    bytes: Buffer;
    mimeType: string;
    originalName: string;
  }): Promise<SavedUpload> {
    if (!input.bytes.length) {
      throw new ImageUploadServiceError("Filen är tom.", "INVALID");
    }
    if (input.bytes.length > MAX_UPLOAD_BYTES) {
      throw new ImageUploadServiceError(
        "Filen är för stor (max 5 MB).",
        "TOO_LARGE",
      );
    }
    const fileName = buildUploadFileName(input.originalName, input.mimeType);
    const relativeDir = UPLOAD_PUBLIC_DIR;
    const absoluteDir = path.join(this.publicRoot, relativeDir);
    await mkdir(absoluteDir, { recursive: true });
    const absolutePath = path.join(absoluteDir, fileName);
    await writeFile(absolutePath, input.bytes);
    return {
      imageUrl: `/${relativeDir}/${fileName}`,
      absolutePath,
    };
  }
}
