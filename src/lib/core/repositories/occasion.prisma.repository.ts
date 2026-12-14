/**
 * Prisma-implementation av IOccasionRepository.
 */

import { prisma } from "@/lib/db";
import type { IOccasionRepository } from "./occasion.repository";
import type { CreateOccasionInput, Occasion, UpdateOccasionInput } from "@/lib/core/types/occasion";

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
    const row = await prisma.occasion.create({ data: input });
    return mapRow(row);
  }

  async update(id: string, input: UpdateOccasionInput): Promise<Occasion | null> {
    const current = await prisma.occasion.findUnique({ where: { id } });
    if (!current) {
      return null;
    }
    try {
      const row = await prisma.occasion.update({ where: { id }, data: input });
      if (input.slug && input.slug !== current.slug) {
        const products = await prisma.product.findMany({
          where: { occasions: { has: current.slug } },
        });
        for (const product of products) {
          await prisma.product.update({
            where: { id: product.id },
            data: {
              occasions: product.occasions.map((slug) => (slug === current.slug ? input.slug! : slug)),
            },
          });
        }
      }
      return mapRow(row);
    } catch {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.occasion.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}
