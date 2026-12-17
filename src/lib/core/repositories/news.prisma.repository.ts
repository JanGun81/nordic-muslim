/**
 * Prisma-implementation av INewsRepository.
 */

import { prisma } from "@/lib/db";
import type { INewsRepository } from "./news.repository";
import type { CreateNewsPostInput, NewsPost, UpdateNewsPostInput } from "@/lib/core/types/news";

function mapRow(row: {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  imageUrl: string | null;
  published: boolean;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): NewsPost {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    body: row.body,
    imageUrl: row.imageUrl,
    published: row.published,
    publishedAt: row.publishedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaNewsRepository implements INewsRepository {
  async findAll(): Promise<NewsPost[]> {
    const rows = await prisma.newsPost.findMany({
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    });
    return rows.map(mapRow);
  }

  async findPublished(limit?: number): Promise<NewsPost[]> {
    const rows = await prisma.newsPost.findMany({
      where: { published: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      ...(limit !== undefined ? { take: limit } : {}),
    });
    return rows.map(mapRow);
  }

  async findById(id: string): Promise<NewsPost | null> {
    const row = await prisma.newsPost.findUnique({ where: { id } });
    return row ? mapRow(row) : null;
  }

  async findBySlug(slug: string): Promise<NewsPost | null> {
    const row = await prisma.newsPost.findUnique({ where: { slug } });
    return row ? mapRow(row) : null;
  }

  async create(input: CreateNewsPostInput): Promise<NewsPost> {
    const published = input.published ?? false;
    const row = await prisma.newsPost.create({
      data: {
        title: input.title,
        slug: input.slug,
        excerpt: input.excerpt ?? null,
        body: input.body,
        imageUrl: input.imageUrl ?? null,
        published,
        publishedAt: published
          ? (input.publishedAt ?? new Date())
          : (input.publishedAt ?? null),
      },
    });
    return mapRow(row);
  }

  async update(id: string, input: UpdateNewsPostInput): Promise<NewsPost | null> {
    const existing = await prisma.newsPost.findUnique({ where: { id } });
    if (!existing) return null;

    let publishedAt = input.publishedAt;
    if (input.published === true && !existing.published && publishedAt === undefined) {
      publishedAt = new Date();
    }
    if (input.published === false && publishedAt === undefined) {
      publishedAt = null;
    }

    const row = await prisma.newsPost.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.excerpt !== undefined ? { excerpt: input.excerpt } : {}),
        ...(input.body !== undefined ? { body: input.body } : {}),
        ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
        ...(input.published !== undefined ? { published: input.published } : {}),
        ...(publishedAt !== undefined ? { publishedAt } : {}),
      },
    });
    return mapRow(row);
  }

  async delete(id: string): Promise<boolean> {
    const existing = await prisma.newsPost.findUnique({ where: { id } });
    if (!existing) return false;
    await prisma.newsPost.delete({ where: { id } });
    return true;
  }
}
