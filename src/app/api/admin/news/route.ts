/**
 * API: admin lista + skapa nyheter.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import { validateCreateNewsRequest } from "@/lib/api-contract/news";
import { newsService } from "@/lib/core/services";
import { NewsServiceError } from "@/lib/core/services/news.service";
import { toNewsPostDto } from "@/lib/news-dto";

export const dynamic = "force-dynamic";

export async function GET() {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }
  const posts = await newsService.getAllNews();
  return NextResponse.json({ posts: posts.map(toNewsPostDto) });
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

  const parsed = validateCreateNewsRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  try {
    const post = await newsService.createNews(parsed.value);
    return NextResponse.json({ post: toNewsPostDto(post) }, { status: 201 });
  } catch (error) {
    if (error instanceof NewsServiceError) {
      const status = error.code === "CONFLICT" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("POST /api/admin/news:", error);
    return NextResponse.json({ errors: ["Kunde inte skapa nyhet."] }, { status: 500 });
  }
}
