import { prisma } from "@/lib/db";
import type { CreateNewsInput, NewsPost, UpdateNewsInput } from "@/lib/core/types/news";
import type { INewsRepository } from "./news.repository";

function mapRow(row: {
  id: string;
  title: string;
  slug: string;
  body: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}): NewsPost {
  return row;
}

export class PrismaNewsRepository implements INewsRepository {
  async findPublished(): Promise<NewsPost[]> {
    const rows = await prisma.newsPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(mapRow);
  }

  async findAll(): Promise<NewsPost[]> {
    const rows = await prisma.newsPost.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(mapRow);
  }

  async findBySlug(slug: string): Promise<NewsPost | null> {
    const row = await prisma.newsPost.findUnique({ where: { slug } });
    return row ? mapRow(row) : null;
  }

  async create(input: CreateNewsInput): Promise<NewsPost> {
    const row = await prisma.newsPost.create({ data: input });
    return mapRow(row);
  }

  async update(id: string, input: UpdateNewsInput): Promise<NewsPost | null> {
    try {
      const row = await prisma.newsPost.update({ where: { id }, data: input });
      return mapRow(row);
    } catch {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.newsPost.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}
