import type { NewsPostDto } from "@/lib/api-contract/types";
import type { NewsPost } from "@/lib/core/types/news";

export function toNewsDto(post: NewsPost): NewsPostDto {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    body: post.body,
    published: post.published,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  };
}
