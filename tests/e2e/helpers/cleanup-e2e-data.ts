/**
 * Tar bort E2E-skapad katalogdata från databasen.
 * Namn/slug som börjar med "E2E " / "e2e-" räknas som testdata.
 */

import { PrismaClient } from "@prisma/client";

const e2eNameOrSlug = {
  OR: [{ name: { startsWith: "E2E " } }, { slug: { startsWith: "e2e-" } }],
} as const;

export async function cleanupE2eData(): Promise<{
  products: number;
  categories: number;
  occasions: number;
}> {
  const prisma = new PrismaClient();
  try {
    // Produkter först (FK mot kategori).
    const products = await prisma.product.deleteMany({ where: e2eNameOrSlug });
    const categories = await prisma.category.deleteMany({ where: e2eNameOrSlug });
    const occasions = await prisma.occasion.deleteMany({ where: e2eNameOrSlug });
    return {
      products: products.count,
      categories: categories.count,
      occasions: occasions.count,
    };
  } finally {
    await prisma.$disconnect();
  }
}
