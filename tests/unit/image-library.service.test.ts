import { describe, expect, it } from "vitest";
import { mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { ImageLibraryService } from "@/lib/core/services/image-library.service";

describe("ImageLibraryService", () => {
  it("listar bilder under images och uploads", async () => {
    const root = await mkdtempSafe();
    const images = path.join(root, "images");
    await mkdir(path.join(images, "uploads"), { recursive: true });
    await writeFile(path.join(images, "abaya.png"), Buffer.from([1]));
    await writeFile(path.join(images, "uploads", "ny.jpg"), Buffer.from([2]));
    await writeFile(path.join(images, "readme.txt"), "nej");

    const listed = await new ImageLibraryService(root).listImages();
    expect(listed.map((i) => i.imageUrl).sort()).toEqual([
      "/images/abaya.png",
      "/images/uploads/ny.jpg",
    ]);
    await rm(root, { recursive: true, force: true });
  });
});

async function mkdtempSafe() {
  const { mkdtemp } = await import("node:fs/promises");
  return mkdtemp(path.join(os.tmpdir(), "nm-lib-"));
}
