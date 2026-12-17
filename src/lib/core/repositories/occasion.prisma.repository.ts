/**
 * Prisma-implementation av IOccasionRepository.
 */

import { prisma } from "@/lib/db";
import type { IOccasionRepository } from "./occasion.repository";
import type { Occasion } from "@/lib/core/types/occasion";
import type { CreateOccasionInput, UpdateOccasionInput } from "@/lib/core/types/catalog-write";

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

  async findById(id: string): Promise<Occasion | null> {
    const row = await prisma.occasion.findUnique({ where: { id } });
    return row ? mapRow(row) : null;
  }

  async findBySlug(slug: string): Promise<Occasion | null> {
    const row = await prisma.occasion.findUnique({ where: { slug } });
    return row ? mapRow(row) : null;
  }

  async create(input: CreateOccasionInput): Promise<Occasion> {
    const row = await prisma.occasion.create({
      data: {
        name: input.name,
        slug: input.slug,
        sortOrder: input.sortOrder ?? 0,
        imageUrl: input.imageUrl ?? null,
      },
    });
    return mapRow(row);
  }

  async update(id: string, input: UpdateOccasionInput): Promise<Occasion | null> {
    const existing = await prisma.occasion.findUnique({ where: { id } });
    if (!existing) {
      return null;
    }
    const row = await prisma.occasion.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
        ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
      },
    });
    return mapRow(row);
  }

  async delete(id: string): Promise<boolean> {
    const existing = await prisma.occasion.findUnique({ where: { id } });
    if (!existing) {
      return false;
    }
    await prisma.occasion.delete({ where: { id } });
    return true;
  }
}
