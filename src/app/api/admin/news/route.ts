import { NextResponse } from "next/server";
import { validateCreateNews } from "@/lib/api-contract/catalog";
import type { AdminErrorBody, NewsPostsResponse } from "@/lib/api-contract/types";
import { newsService } from "@/lib/core/services";
import { toNewsDto } from "@/lib/news-dto";
import { requireAdminSession } from "@/lib/require-admin";

export async function GET() {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }
  const posts = await newsService.listAll();
  const response: NewsPostsResponse = { posts: posts.map(toNewsDto) };
  return NextResponse.json(response);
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
  const validated = validateCreateNews(body);
  if (!validated.ok) {
    return NextResponse.json({ errors: validated.errors } satisfies AdminErrorBody, { status: 400 });
  }
  const result = await newsService.createPost(validated.value);
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors } satisfies AdminErrorBody, { status: 400 });
  }
  return NextResponse.json({ post: toNewsDto(result.post) }, { status: 201 });
}
