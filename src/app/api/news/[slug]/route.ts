/**
 * Publik API: en publicerad nyhet via slug.
 */

import { NextResponse } from "next/server";
import { newsService } from "@/lib/core/services";
import { toPublicNewsPostDto } from "@/lib/news-dto";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  try {
    const post = await newsService.getPublishedBySlug(slug);
    if (!post) {
      return NextResponse.json({ post: null }, { status: 404 });
    }
    return NextResponse.json({ post: toPublicNewsPostDto(post) });
  } catch (error) {
    console.error("GET /api/news/[slug]:", error);
    return NextResponse.json({ post: null }, { status: 404 });
  }
}
