/**
 * Repository-gränssnitt för produktkategorier (butikens kategorimeny).
 */

import type { Category } from "@/lib/core/types/category";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/core/types/catalog-write";

export interface ICategoryRepository {
  findAllOrderedByName(): Promise<Category[]>;
  findById(id: string): Promise<Category | null>;
  findBySlug(slug: string): Promise<Category | null>;
  create(input: CreateCategoryInput): Promise<Category>;
  update(id: string, input: UpdateCategoryInput): Promise<Category | null>;
  delete(id: string): Promise<boolean>;
}
