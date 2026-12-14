/**
 * API: GET/POST /api/admin/products – admin produktlista och skapa (kräver ADMIN-session).
 */

import { NextResponse } from "next/server";
import { validateCreateProductRequest } from "@/lib/api-contract/product";
import type { AdminErrorBody, ProductResponse, ProductsResponse } from "@/lib/api-contract/types";
import { productService } from "@/lib/core/services";
import { toProductDto } from "@/lib/product-dto";
import { requireAdminSession } from "@/lib/require-admin";

export async function GET() {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }

  const products = await productService.getAllProducts();
  const response: ProductsResponse = { products: products.map(toProductDto) };
  return NextResponse.json(response);
}

export async function POST(request: Request) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: ["Ogiltig JSON."] } satisfies AdminErrorBody, { status: 400 });
  }

  const validated = validateCreateProductRequest(body);
  if (!validated.ok) {
    return NextResponse.json({ errors: validated.errors } satisfies AdminErrorBody, { status: 400 });
  }

  const result = await productService.createProduct(validated.value);
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors } satisfies AdminErrorBody, { status: 400 });
  }

  const response: ProductResponse = { product: toProductDto(result.product) };
  return NextResponse.json(response, { status: 201 });
}
