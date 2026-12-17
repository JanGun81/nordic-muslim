import type { NewsPost } from "@/lib/core/types/news";

export interface NewsPostDto {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  imageUrl: string | null;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function toNewsPostDto(post: NewsPost): NewsPostDto {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    body: post.body,
    imageUrl: post.imageUrl,
    published: post.published,
    publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  };
}

/** Publik DTO utan admin-fält (published alltid true i listan). */
export function toPublicNewsPostDto(post: NewsPost): Omit<NewsPostDto, "published" | "createdAt" | "updatedAt"> {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    body: post.body,
    imageUrl: post.imageUrl,
    publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
  };
}
