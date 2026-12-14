import type { CreateNewsInput, NewsPost, UpdateNewsInput } from "@/lib/core/types/news";

export interface INewsRepository {
  findPublished(): Promise<NewsPost[]>;
  findAll(): Promise<NewsPost[]>;
  findBySlug(slug: string): Promise<NewsPost | null>;
  create(input: CreateNewsInput): Promise<NewsPost>;
  update(id: string, input: UpdateNewsInput): Promise<NewsPost | null>;
  delete(id: string): Promise<boolean>;
}
