/**
 * Repository-gränssnitt för produkter.
 * Affärslogiken beror på detta – inte på Prisma.
 * Byt implementation (t.ex. till Supabase eller annan ORM) utan att röra tjänsterna.
 */

import type { ProductWithCategory } from "@/lib/core/types/product";
import type { CreateProductInput, UpdateProductInput } from "@/lib/core/types/product-write";

export interface IProductRepository {
  findAll(): Promise<ProductWithCategory[]>;
  findById(id: string): Promise<ProductWithCategory | null>;
  findBySlug(slug: string): Promise<ProductWithCategory | null>;
  findByCategoryId(categoryId: string): Promise<ProductWithCategory[]>;
  create(input: CreateProductInput): Promise<ProductWithCategory>;
  update(id: string, input: UpdateProductInput): Promise<ProductWithCategory | null>;
  delete(id: string): Promise<boolean>;
}
