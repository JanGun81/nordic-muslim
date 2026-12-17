/**
 * Kategoritjänst – listar och administrerar produktkategorier.
 */

import type { ICategoryRepository } from "@/lib/core/repositories/category.repository";
import type { Category } from "@/lib/core/types/category";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/core/types/catalog-write";

export class CategoryServiceError extends Error {
  constructor(
    message: string,
    readonly code: "NOT_FOUND" | "CONFLICT" | "IN_USE",
  ) {
    super(message);
    this.name = "CategoryServiceError";
  }
}

export class CategoryService {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async getAllCategories(): Promise<Category[]> {
    return this.categoryRepository.findAllOrderedByName();
  }

  async getCategoryById(id: string): Promise<Category | null> {
    return this.categoryRepository.findById(id);
  }

  async createCategory(input: CreateCategoryInput): Promise<Category> {
    const existing = await this.categoryRepository.findBySlug(input.slug);
    if (existing) {
      throw new CategoryServiceError("Slug används redan.", "CONFLICT");
    }
    return this.categoryRepository.create(input);
  }

  async updateCategory(id: string, input: UpdateCategoryInput): Promise<Category> {
    if (input.slug) {
      const bySlug = await this.categoryRepository.findBySlug(input.slug);
      if (bySlug && bySlug.id !== id) {
        throw new CategoryServiceError("Slug används redan.", "CONFLICT");
      }
    }
    try {
      const updated = await this.categoryRepository.update(id, input);
      if (!updated) {
        throw new CategoryServiceError("Kategorin hittades inte.", "NOT_FOUND");
      }
      return updated;
    } catch (error) {
      if (error instanceof CategoryServiceError) {
        throw error;
      }
      throw error;
    }
  }

  async deleteCategory(id: string): Promise<void> {
    const existing = await this.categoryRepository.findById(id);
    if (!existing) {
      throw new CategoryServiceError("Kategorin hittades inte.", "NOT_FOUND");
    }
    try {
      const deleted = await this.categoryRepository.delete(id);
      if (!deleted) {
        throw new CategoryServiceError("Kategorin hittades inte.", "NOT_FOUND");
      }
    } catch (error) {
      if (error instanceof CategoryServiceError) {
        throw error;
      }
      const message = error instanceof Error ? error.message : "";
      if (/foreign key|Foreign key|Product|product/i.test(message)) {
        throw new CategoryServiceError(
          "Kategorin kan inte tas bort eftersom den har produkter.",
          "IN_USE",
        );
      }
      throw error;
    }
  }
}
