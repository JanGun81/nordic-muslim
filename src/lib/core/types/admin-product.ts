/**
 * Indata för admin produkt-CRUD (domänlager).
 */

export interface CreateProductInput {
  name: string;
  slug: string;
  description: string | null;
  priceCents: number;
  imageUrl: string | null;
  categoryId: string;
  inStock: boolean;
  stockQuantity: number;
  occasions: string[];
}

export interface UpdateProductInput {
  name?: string;
  slug?: string;
  description?: string | null;
  priceCents?: number;
  imageUrl?: string | null;
  categoryId?: string;
  inStock?: boolean;
  stockQuantity?: number;
  occasions?: string[];
}
