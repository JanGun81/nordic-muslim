/**
 * Prisma-implementation av IOccasionRepository.
 */

import { prisma } from "@/lib/db";
import type { IOccasionRepository } from "./occasion.repository";
import type { Occasion } from "@/lib/core/types/occasion";

function mapRow(row: {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Occasion {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sortOrder: row.sortOrder,
    imageUrl: row.imageUrl,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaOccasionRepository implements IOccasionRepository {
  async findAllOrdered(): Promise<Occasion[]> {
    const rows = await prisma.occasion.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return rows.map(mapRow);
  }
}
