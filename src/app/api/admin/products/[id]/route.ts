/**
 * API: admin hämta/uppdatera/ta bort produkt via id.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import { validateUpdateProductRequest } from "@/lib/api-contract/product";
import type { AdminProductResponse } from "@/lib/api-contract/types";
import { productService } from "@/lib/core/services";
import { ProductServiceError } from "@/lib/core/services/product.service";
import { toAdminProductDto } from "@/lib/product-dto";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const { id } = await context.params;
  const product = await productService.getProductById(id);
  if (!product) {
    return NextResponse.json({ product: null } satisfies AdminProductResponse, { status: 404 });
  }
  return NextResponse.json({ product: toAdminProductDto(product) } satisfies AdminProductResponse);
}

export async function PATCH(request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: ["Ogiltig JSON."] }, { status: 400 });
  }

  const parsed = validateUpdateProductRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  try {
    const product = await productService.updateProduct(id, parsed.value);
    return NextResponse.json({ product: toAdminProductDto(product) } satisfies AdminProductResponse);
  } catch (error) {
    if (error instanceof ProductServiceError) {
      const status =
        error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("PATCH /api/admin/products/[id]:", error);
    return NextResponse.json({ errors: ["Kunde inte uppdatera produkt."] }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const { id } = await context.params;

  try {
    await productService.deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ProductServiceError) {
      const status =
        error.code === "NOT_FOUND" ? 404 : error.code === "IN_USE" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("DELETE /api/admin/products/[id]:", error);
    return NextResponse.json({ errors: ["Kunde inte ta bort produkt."] }, { status: 500 });
  }
}
