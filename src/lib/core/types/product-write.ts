/**
 * Indata för skapa/uppdatera produkt (admin CRUD).
 */

export interface ProductVariantWriteInput {
  style?: string | null;
  color?: string | null;
  size?: string | null;
  material?: string | null;
  sku?: string | null;
  priceCents?: number | null;
  imageUrl?: string | null;
  inStock?: boolean;
}

export interface CreateProductInput {
  name: string;
  slug: string;
  description?: string | null;
  priceCents: number;
  imageUrl?: string | null;
  categoryId: string;
  inStock?: boolean;
  stockQuantity?: number;
  occasions?: string[];
  variants?: ProductVariantWriteInput[];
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
  /** Om satt ersätts alla varianter. Utelämnad = behåll befintliga. */
  variants?: ProductVariantWriteInput[];
}
