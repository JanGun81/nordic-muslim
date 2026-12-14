/**
 * Produkttjänst – affärslogik, ramverksoberoende.
 * Tar in repository via dependency (enkel “injection”) så att implementationen kan bytas.
 */

import type { IProductRepository } from "@/lib/core/repositories/product.repository";
import type { CreateProductInput, UpdateProductInput } from "@/lib/core/types/admin-product";
import type { ProductWithCategory } from "@/lib/core/types/product";

export type ProductWriteResult =
  | { ok: true; product: ProductWithCategory }
  | { ok: false; errors: string[] };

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

  async createProduct(input: CreateProductInput): Promise<ProductWriteResult> {
    const existing = await this.productRepository.findBySlug(input.slug);
    if (existing) {
      return { ok: false, errors: [`Slug "${input.slug}" används redan.`] };
    }
    try {
      const product = await this.productRepository.create(input);
      return { ok: true, product };
    } catch {
      return { ok: false, errors: ["Kunde inte skapa produkten (kontrollera categoryId)."] };
    }
  }

  async updateProduct(id: string, input: UpdateProductInput): Promise<ProductWriteResult> {
    if (input.slug) {
      const existing = await this.productRepository.findBySlug(input.slug);
      if (existing && existing.id !== id) {
        return { ok: false, errors: [`Slug "${input.slug}" används redan.`] };
      }
    }
    const product = await this.productRepository.update(id, input);
    if (!product) {
      return { ok: false, errors: ["Produkten hittades inte."] };
    }
    return { ok: true, product };
  }

  async deleteProduct(id: string): Promise<{ ok: true } | { ok: false; errors: string[] }> {
    const deleted = await this.productRepository.delete(id);
    if (!deleted) {
      return { ok: false, errors: ["Produkten hittades inte eller kunde inte tas bort."] };
    }
    return { ok: true };
  }
}
