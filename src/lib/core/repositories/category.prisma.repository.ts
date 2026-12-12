/**
 * Prisma-implementation av ICategoryRepository.
 */

import { prisma } from "@/lib/db";
import type { ICategoryRepository } from "./category.repository";
import type { Category } from "@/lib/core/types/category";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/core/types/catalog-write";

function mapRow(row: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaCategoryRepository implements ICategoryRepository {
  async findAllOrderedByName(): Promise<Category[]> {
    const rows = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    return rows.map(mapRow);
  }

  async findById(id: string): Promise<Category | null> {
    const row = await prisma.category.findUnique({ where: { id } });
    return row ? mapRow(row) : null;
  }

  async findBySlug(slug: string): Promise<Category | null> {
    const row = await prisma.category.findUnique({ where: { slug } });
    return row ? mapRow(row) : null;
  }

  async create(input: CreateCategoryInput): Promise<Category> {
    const row = await prisma.category.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
      },
    });
    return mapRow(row);
  }

  async update(id: string, input: UpdateCategoryInput): Promise<Category | null> {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return null;
    }
    const row = await prisma.category.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
      },
    });
    return mapRow(row);
  }

  async delete(id: string): Promise<boolean> {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return false;
    }
    await prisma.category.delete({ where: { id } });
    return true;
  }
}
