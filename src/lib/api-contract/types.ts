/**
 * API-kontrakt – typer som både backend och frontend använder.
 * Ändra här om ni byter API-format; frontend behöver bara uppdatera anropen.
 */

export interface ProductCategoryDto {
  id: string;
  name: string;
  slug: string;
}

export interface ProductVariantDto {
  id: string;
  style: string | null;
  color: string | null;
  size: string | null;
  material: string | null;
  sku: string | null;
  priceCents: number | null;
  imageUrl: string | null;
  inStock: boolean;
}

export interface ProductDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  priceCents: number;
  imageUrl: string | null;
  categoryId: string;
  category: ProductCategoryDto;
  inStock: boolean;
  stockQuantity?: number;
  createdAt: string; // ISO
  updatedAt: string;
  variants?: ProductVariantDto[];
  /** Tillfällen för wizarden – sluggar som matchar Occasion.slug. */
  occasions?: string[];
}

/** GET /api/occasions – katalog av tillfällen för wizard steg 1. */
export interface OccasionDto {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
}

export interface OccasionsResponse {
  occasions: OccasionDto[];
}

export interface ProductsResponse {
  products: ProductDto[];
}

/** GET /api/categories – lista kategorier för meny (samma form som ProductDto.category). */
export interface CategoriesResponse {
  categories: ProductCategoryDto[];
}

export interface ProductResponse {
  product: ProductDto | null;
}

/** POST /api/orders – lyckad skapad order (DTO med ISO-datum). */
export interface CreatedOrderDto {
  id: string;
  totalCents: number;
  status: string;
  createdAt: string;
}

export interface PayPalPaymentDto {
  method: "PAYPAL";
  approvalUrl: string;
  /** Satt i testläge. Ingen riktig betalning. */
  test?: boolean;
}

export interface SwishPaymentDto {
  method: "SWISH";
  deeplink: string | null;
  qrDataUrl: string | null;
  /** Satt i testläge. Ingen riktig betalning. */
  test?: boolean;
}

export type EmailNoticeDto = "delivered" | "outbox" | "skipped";

export interface CreateOrderResponse {
  order: CreatedOrderDto;
  payment: PayPalPaymentDto | SwishPaymentDto;
  emailSent: EmailNoticeDto;
}

/** POST /api/orders – validerings- eller affärsfel. */
export interface CreateOrderErrorBody {
  errors: string[];
}

/** Admin produkt-CRUD – gemensam felform. */
export interface AdminErrorBody {
  errors: string[];
}

export interface NewsPostDto {
  id: string;
  title: string;
  slug: string;
  body: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NewsPostsResponse {
  posts: NewsPostDto[];
}
