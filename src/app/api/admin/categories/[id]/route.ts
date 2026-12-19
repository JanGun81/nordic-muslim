/**
 * API: admin hämta/uppdatera/ta bort kategori.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import { validateUpdateCategoryRequest } from "@/lib/api-contract/catalog";
import { categoryService } from "@/lib/core/services";
import { CategoryServiceError } from "@/lib/core/services/category.service";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const { id } = await context.params;
  const category = await categoryService.getCategoryById(id);
  if (!category) {
    return NextResponse.json({ category: null }, { status: 404 });
  }
  return NextResponse.json({ category });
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

  const parsed = validateUpdateCategoryRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  try {
    const category = await categoryService.updateCategory(id, parsed.value);
    return NextResponse.json({ category });
  } catch (error) {
    if (error instanceof CategoryServiceError) {
      const status =
        error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("PATCH /api/admin/categories/[id]:", error);
    return NextResponse.json({ errors: ["Kunde inte uppdatera kategori."] }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const { id } = await context.params;
  try {
    await categoryService.deleteCategory(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof CategoryServiceError) {
      const status =
        error.code === "NOT_FOUND" ? 404 : error.code === "IN_USE" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("DELETE /api/admin/categories/[id]:", error);
    return NextResponse.json({ errors: ["Kunde inte ta bort kategori."] }, { status: 500 });
  }
}
