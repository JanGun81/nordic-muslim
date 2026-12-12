import type { CreateNewsPostInput, NewsPost, UpdateNewsPostInput } from "@/lib/core/types/news";

export interface INewsRepository {
  findAll(): Promise<NewsPost[]>;
  findPublished(limit?: number): Promise<NewsPost[]>;
  findById(id: string): Promise<NewsPost | null>;
  findBySlug(slug: string): Promise<NewsPost | null>;
  create(input: CreateNewsPostInput): Promise<NewsPost>;
  update(id: string, input: UpdateNewsPostInput): Promise<NewsPost | null>;
  delete(id: string): Promise<boolean>;
}
