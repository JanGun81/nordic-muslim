/**
 * API: admin produktlista + skapa produkt.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import { validateCreateProductRequest } from "@/lib/api-contract/product";
import type { AdminProductResponse, AdminProductsResponse } from "@/lib/api-contract/types";
import { productService } from "@/lib/core/services";
import { ProductServiceError } from "@/lib/core/services/product.service";
import { toAdminProductDto } from "@/lib/product-dto";

export const dynamic = "force-dynamic";

export async function GET() {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const products = await productService.getAllProducts();
  const response: AdminProductsResponse = { products: products.map(toAdminProductDto) };
  return NextResponse.json(response);
}

export async function POST(request: Request) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: ["Ogiltig JSON."] }, { status: 400 });
  }

  const parsed = validateCreateProductRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  try {
    const product = await productService.createProduct(parsed.value);
    const response: AdminProductResponse = { product: toAdminProductDto(product) };
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    if (error instanceof ProductServiceError) {
      const status = error.code === "CONFLICT" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("POST /api/admin/products:", error);
    return NextResponse.json({ errors: ["Kunde inte skapa produkt."] }, { status: 500 });
  }
}
