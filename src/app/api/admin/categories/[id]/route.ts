import { NextResponse } from "next/server";
import { validateUpdateCategory } from "@/lib/api-contract/catalog";
import type { AdminErrorBody } from "@/lib/api-contract/types";
import { categoryService } from "@/lib/core/services";
import { requireAdminSession } from "@/lib/require-admin";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: ["Ogiltig JSON."] } satisfies AdminErrorBody, { status: 400 });
  }
  const validated = validateUpdateCategory(body);
  if (!validated.ok) {
    return NextResponse.json({ errors: validated.errors } satisfies AdminErrorBody, { status: 400 });
  }
  const result = await categoryService.updateCategory(id, validated.value);
  if (!result.ok) {
    const status = result.errors.some((e) => e.includes("hittades inte")) ? 404 : 400;
    return NextResponse.json({ errors: result.errors } satisfies AdminErrorBody, { status });
  }
  return NextResponse.json({ category: result.category });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }
  const { id } = await context.params;
  const result = await categoryService.deleteCategory(id);
  if (!result.ok) {
    const status = result.errors.some((e) => e.includes("hittades inte")) ? 404 : 400;
    return NextResponse.json({ errors: result.errors } satisfies AdminErrorBody, { status });
  }
  return NextResponse.json({ ok: true });
}
