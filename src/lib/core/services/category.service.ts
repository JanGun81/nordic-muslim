/**
 * Kategoritjänst – listar butikens produktkategorier för meny och filter.
 */

import type { ICategoryRepository } from "@/lib/core/repositories/category.repository";
import type { Category, CreateCategoryInput, UpdateCategoryInput } from "@/lib/core/types/category";

export type CategoryWriteResult =
  | { ok: true; category: Category }
  | { ok: false; errors: string[] };

export class CategoryService {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async getAllCategories(): Promise<Category[]> {
    return this.categoryRepository.findAllOrderedByName();
  }

  async createCategory(input: CreateCategoryInput): Promise<CategoryWriteResult> {
    const existing = await this.categoryRepository.findBySlug(input.slug);
    if (existing) {
      return { ok: false, errors: [`Slug "${input.slug}" används redan.`] };
    }
    const category = await this.categoryRepository.create(input);
    return { ok: true, category };
  }

  async updateCategory(id: string, input: UpdateCategoryInput): Promise<CategoryWriteResult> {
    if (input.slug) {
      const existing = await this.categoryRepository.findBySlug(input.slug);
      if (existing && existing.id !== id) {
        return { ok: false, errors: [`Slug "${input.slug}" används redan.`] };
      }
    }
    const category = await this.categoryRepository.update(id, input);
    if (!category) {
      return { ok: false, errors: ["Kategorin hittades inte."] };
    }
    return { ok: true, category };
  }

  async deleteCategory(id: string): Promise<{ ok: true } | { ok: false; errors: string[] }> {
    const count = await this.categoryRepository.countProducts(id);
    if (count > 0) {
      return {
        ok: false,
        errors: ["Kategorin har produkter. Flytta eller ta bort dem först."],
      };
    }
    const deleted = await this.categoryRepository.delete(id);
    if (!deleted) {
      return { ok: false, errors: ["Kategorin hittades inte."] };
    }
    return { ok: true };
  }
}
