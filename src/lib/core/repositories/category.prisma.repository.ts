/**
 * Prisma-implementation av ICategoryRepository.
 */

import { prisma } from "@/lib/db";
import type { ICategoryRepository } from "./category.repository";
import type { Category, CreateCategoryInput, UpdateCategoryInput } from "@/lib/core/types/category";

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

  async countProducts(id: string): Promise<number> {
    return prisma.product.count({ where: { categoryId: id } });
  }

  async create(input: CreateCategoryInput): Promise<Category> {
    const row = await prisma.category.create({ data: input });
    return mapRow(row);
  }

  async update(id: string, input: UpdateCategoryInput): Promise<Category | null> {
    try {
      const row = await prisma.category.update({ where: { id }, data: input });
      return mapRow(row);
    } catch {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.category.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}
