/**
 * Tar bort E2E-skapad katalogdata från databasen och e2e-uppladdningar.
 * Namn/slug som börjar med "E2E " / "e2e-" räknas som testdata.
 */

import { readdir, unlink } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const e2eNameOrSlug = {
  OR: [{ name: { startsWith: "E2E " } }, { slug: { startsWith: "e2e-" } }],
} as const;

async function cleanupE2eUploads(): Promise<number> {
  const dir = path.join(process.cwd(), "public", "images", "uploads");
  let removed = 0;
  try {
    const files = await readdir(dir);
    for (const file of files) {
      if (!file.startsWith("e2e-")) continue;
      await unlink(path.join(dir, file));
      removed += 1;
    }
  } catch {
    // Mappen saknas – inget att städa.
  }
  return removed;
}

export async function cleanupE2eData(): Promise<{
  products: number;
  categories: number;
  occasions: number;
  news: number;
  uploads: number;
}> {
  const prisma = new PrismaClient();
  try {
    // Produkter först (FK mot kategori).
    const products = await prisma.product.deleteMany({ where: e2eNameOrSlug });
    const categories = await prisma.category.deleteMany({ where: e2eNameOrSlug });
    const occasions = await prisma.occasion.deleteMany({ where: e2eNameOrSlug });
    const news = await prisma.newsPost.deleteMany({
      where: {
        OR: [{ title: { startsWith: "E2E " } }, { slug: { startsWith: "e2e-" } }],
      },
    });
    const uploads = await cleanupE2eUploads();
    return {
      products: products.count,
      categories: categories.count,
      occasions: occasions.count,
      news: news.count,
      uploads,
    };
  } finally {
    await prisma.$disconnect();
  }
}
