import { describe, expect, it } from "vitest";
import {
  buildUploadFileName,
  extensionForMime,
  ImageUploadService,
  ImageUploadServiceError,
  MAX_UPLOAD_BYTES,
  sanitizeBaseName,
} from "@/lib/core/services/image-upload.service";
import os from "node:os";
import path from "node:path";
import { mkdtemp, readFile, rm } from "node:fs/promises";

describe("image upload helpers", () => {
  it("mappar tillåtna mime-typer", () => {
    expect(extensionForMime("image/png")).toBe(".png");
    expect(extensionForMime("image/jpeg")).toBe(".jpg");
    expect(extensionForMime("text/plain")).toBeNull();
  });

  it("sanerar filnamn", () => {
    expect(sanitizeBaseName("Min Bild!.PNG")).toBe("min-bild");
    expect(sanitizeBaseName("@@@")).toBe("bild");
  });

  it("bygger unikt uppladdningsnamn", () => {
    const name = buildUploadFileName("e2e-tiny.png", "image/png");
    expect(name).toMatch(/^e2e-tiny-[a-z0-9]+\.png$/);
  });
});

describe("ImageUploadService", () => {
  it("sparar png under public/images/uploads", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "nm-upload-"));
    const service = new ImageUploadService(root);
    const bytes = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    const saved = await service.saveImage({
      bytes,
      mimeType: "image/png",
      originalName: "e2e-tiny.png",
    });
    expect(saved.imageUrl).toMatch(/^\/images\/uploads\/e2e-tiny-.+\.png$/);
    const disk = await readFile(saved.absolutePath);
    expect(disk.equals(bytes)).toBe(true);
    await rm(root, { recursive: true, force: true });
  });

  it("avvisar för stora filer", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "nm-upload-"));
    const service = new ImageUploadService(root);
    await expect(
      service.saveImage({
        bytes: Buffer.alloc(MAX_UPLOAD_BYTES + 1),
        mimeType: "image/png",
        originalName: "stor.png",
      }),
    ).rejects.toBeInstanceOf(ImageUploadServiceError);
    await rm(root, { recursive: true, force: true });
  });

  it("avvisar ogiltig mime", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "nm-upload-"));
    const service = new ImageUploadService(root);
    await expect(
      service.saveImage({
        bytes: Buffer.from("hej"),
        mimeType: "application/pdf",
        originalName: "x.pdf",
      }),
    ).rejects.toMatchObject({ code: "UNSUPPORTED" });
    await rm(root, { recursive: true, force: true });
  });
});
