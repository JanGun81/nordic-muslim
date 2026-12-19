/**
 * Publik API: lista publicerade nyheter.
 */

import { NextResponse } from "next/server";
import { newsService } from "@/lib/core/services";
import { toPublicNewsPostDto } from "@/lib/news-dto";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const limitRaw = url.searchParams.get("limit");
  const limit = limitRaw ? Number.parseInt(limitRaw, 10) : undefined;
  try {
    const posts = await newsService.getPublishedNews(
      Number.isFinite(limit) && limit! > 0 ? limit : undefined,
    );
    return NextResponse.json({ posts: posts.map(toPublicNewsPostDto) });
  } catch (error) {
    console.error("GET /api/news:", error);
    return NextResponse.json({ posts: [] });
  }
}
