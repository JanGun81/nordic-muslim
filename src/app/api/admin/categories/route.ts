/**
 * API: admin kategorilista + skapa kategori.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import { validateCreateCategoryRequest } from "@/lib/api-contract/catalog";
import { categoryService } from "@/lib/core/services";
import { CategoryServiceError } from "@/lib/core/services/category.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const categories = await categoryService.getAllCategories();
  return NextResponse.json({ categories });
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

  const parsed = validateCreateCategoryRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  try {
    const category = await categoryService.createCategory(parsed.value);
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    if (error instanceof CategoryServiceError) {
      const status = error.code === "CONFLICT" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("POST /api/admin/categories:", error);
    return NextResponse.json({ errors: ["Kunde inte skapa kategori."] }, { status: 500 });
  }
}
