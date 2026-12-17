/**
 * Listar befintliga bilder under public/images (inkl. uploads).
 */

import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

export type LibraryImage = {
  /** Webbväg, t.ex. /images/abaya_brun.jpg */
  imageUrl: string;
  /** Filnamn för visning */
  name: string;
};

function isImageFile(fileName: string): boolean {
  return IMAGE_EXT.has(path.extname(fileName).toLowerCase());
}

export class ImageLibraryService {
  constructor(
    private readonly publicRoot = path.join(process.cwd(), "public"),
  ) {}

  async listImages(): Promise<LibraryImage[]> {
    const imagesRoot = path.join(this.publicRoot, "images");
    const found: LibraryImage[] = [];

    async function walk(absoluteDir: string, urlPrefix: string) {
      let entries;
      try {
        entries = await readdir(absoluteDir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        if (entry.name.startsWith(".")) continue;
        const absolute = path.join(absoluteDir, entry.name);
        if (entry.isDirectory()) {
          await walk(absolute, `${urlPrefix}/${entry.name}`);
          continue;
        }
        if (!entry.isFile() || !isImageFile(entry.name)) continue;
        const info = await stat(absolute);
        if (!info.isFile()) continue;
        found.push({
          imageUrl: `${urlPrefix}/${entry.name}`,
          name: entry.name,
        });
      }
    }

    await walk(imagesRoot, "/images");
    found.sort((a, b) => a.name.localeCompare(b.name, "sv"));
    return found;
  }
}
