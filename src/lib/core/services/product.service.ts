/**
 * Produkttjänst – affärslogik, ramverksoberoende.
 * Tar in repository via dependency (enkel “injection”) så att implementationen kan bytas.
 */

import type { IProductRepository } from "@/lib/core/repositories/product.repository";
import type { ProductWithCategory } from "@/lib/core/types/product";
import type { CreateProductInput, UpdateProductInput } from "@/lib/core/types/product-write";

export class ProductServiceError extends Error {
  constructor(
    message: string,
    readonly code: "NOT_FOUND" | "CONFLICT" | "INVALID" | "IN_USE",
  ) {
    super(message);
    this.name = "ProductServiceError";
  }
}

export class ProductService {
  constructor(private readonly productRepository: IProductRepository) {}

  async getAllProducts(): Promise<ProductWithCategory[]> {
    return this.productRepository.findAll();
  }

  async getProductById(id: string): Promise<ProductWithCategory | null> {
    return this.productRepository.findById(id);
  }

  async getProductBySlug(slug: string): Promise<ProductWithCategory | null> {
    return this.productRepository.findBySlug(slug);
  }

  async getProductsByCategory(categoryId: string): Promise<ProductWithCategory[]> {
    return this.productRepository.findByCategoryId(categoryId);
  }

  async createProduct(input: CreateProductInput): Promise<ProductWithCategory> {
    const existing = await this.productRepository.findBySlug(input.slug);
    if (existing) {
      throw new ProductServiceError("Slug används redan.", "CONFLICT");
    }
    return this.productRepository.create(input);
  }

  async updateProduct(id: string, input: UpdateProductInput): Promise<ProductWithCategory> {
    if (input.slug) {
      const bySlug = await this.productRepository.findBySlug(input.slug);
      if (bySlug && bySlug.id !== id) {
        throw new ProductServiceError("Slug används redan.", "CONFLICT");
      }
    }

    try {
      const updated = await this.productRepository.update(id, input);
      if (!updated) {
        throw new ProductServiceError("Produkten hittades inte.", "NOT_FOUND");
      }
      return updated;
    } catch (error) {
      if (error instanceof ProductServiceError) {
        throw error;
      }
      throw error;
    }
  }

  async deleteProduct(id: string): Promise<void> {
    const existing = await this.productRepository.findById(id);
    if (!existing) {
      throw new ProductServiceError("Produkten hittades inte.", "NOT_FOUND");
    }

    try {
      const deleted = await this.productRepository.delete(id);
      if (!deleted) {
        throw new ProductServiceError("Produkten hittades inte.", "NOT_FOUND");
      }
    } catch (error) {
      if (error instanceof ProductServiceError) {
        throw error;
      }
      const message = error instanceof Error ? error.message : "";
      if (/foreign key|Foreign key|order_item|OrderItem/i.test(message)) {
        throw new ProductServiceError(
          "Produkten kan inte tas bort eftersom den ingår i ordrar.",
          "IN_USE",
        );
      }
      throw error;
    }
  }
}
