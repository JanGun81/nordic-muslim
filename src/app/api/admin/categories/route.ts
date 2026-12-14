import { NextResponse } from "next/server";
import { validateCreateCategory } from "@/lib/api-contract/catalog";
import type { AdminErrorBody } from "@/lib/api-contract/types";
import { categoryService } from "@/lib/core/services";
import { requireAdminSession } from "@/lib/require-admin";

export async function GET() {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }
  const categories = await categoryService.getAllCategories();
  return NextResponse.json({ categories });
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
  const validated = validateCreateCategory(body);
  if (!validated.ok) {
    return NextResponse.json({ errors: validated.errors } satisfies AdminErrorBody, { status: 400 });
  }
  const result = await categoryService.createCategory(validated.value);
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors } satisfies AdminErrorBody, { status: 400 });
  }
  return NextResponse.json({ category: result.category }, { status: 201 });
}
