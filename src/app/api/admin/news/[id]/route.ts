/**
 * API: admin hämta/uppdatera/ta bort nyhet.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import { validateUpdateNewsRequest } from "@/lib/api-contract/news";
import { newsService } from "@/lib/core/services";
import { NewsServiceError } from "@/lib/core/services/news.service";
import { toNewsPostDto } from "@/lib/news-dto";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }
  const { id } = await context.params;
  const post = await newsService.getNewsById(id);
  if (!post) {
    return NextResponse.json({ post: null }, { status: 404 });
  }
  return NextResponse.json({ post: toNewsPostDto(post) });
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

  const parsed = validateUpdateNewsRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  try {
    const post = await newsService.updateNews(id, parsed.value);
    return NextResponse.json({ post: toNewsPostDto(post) });
  } catch (error) {
    if (error instanceof NewsServiceError) {
      const status =
        error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("PATCH /api/admin/news/[id]:", error);
    return NextResponse.json({ errors: ["Kunde inte uppdatera nyhet."] }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }
  const { id } = await context.params;
  try {
    await newsService.deleteNews(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof NewsServiceError) {
      const status = error.code === "NOT_FOUND" ? 404 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("DELETE /api/admin/news/[id]:", error);
    return NextResponse.json({ errors: ["Kunde inte ta bort nyhet."] }, { status: 500 });
  }
}
