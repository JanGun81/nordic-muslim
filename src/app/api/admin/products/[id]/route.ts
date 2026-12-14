/**
 * API: PATCH/DELETE /api/admin/products/[id] – uppdatera eller ta bort produkt (ADMIN).
 */

import { NextResponse } from "next/server";
import { validateUpdateProductRequest } from "@/lib/api-contract/product";
import type { AdminErrorBody, ProductResponse } from "@/lib/api-contract/types";
import { productService } from "@/lib/core/services";
import { toProductDto } from "@/lib/product-dto";
import { requireAdminSession } from "@/lib/require-admin";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ errors: ["id saknas."] } satisfies AdminErrorBody, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: ["Ogiltig JSON."] } satisfies AdminErrorBody, { status: 400 });
  }

  const validated = validateUpdateProductRequest(body);
  if (!validated.ok) {
    return NextResponse.json({ errors: validated.errors } satisfies AdminErrorBody, { status: 400 });
  }

  const result = await productService.updateProduct(id, validated.value);
  if (!result.ok) {
    const status = result.errors.some((e) => e.includes("hittades inte")) ? 404 : 400;
    return NextResponse.json({ errors: result.errors } satisfies AdminErrorBody, { status });
  }

  const response: ProductResponse = { product: toProductDto(result.product) };
  return NextResponse.json(response);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ errors: ["id saknas."] } satisfies AdminErrorBody, { status: 400 });
  }

  const result = await productService.deleteProduct(id);
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors } satisfies AdminErrorBody, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
