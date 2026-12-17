/**
 * Nyhetstjänst – affärslogik.
 */

import type { INewsRepository } from "@/lib/core/repositories/news.repository";
import type { CreateNewsPostInput, NewsPost, UpdateNewsPostInput } from "@/lib/core/types/news";

export class NewsServiceError extends Error {
  constructor(
    message: string,
    readonly code: "NOT_FOUND" | "CONFLICT" | "INVALID",
  ) {
    super(message);
    this.name = "NewsServiceError";
  }
}

export class NewsService {
  constructor(private readonly newsRepository: INewsRepository) {}

  async getAllNews(): Promise<NewsPost[]> {
    return this.newsRepository.findAll();
  }

  async getPublishedNews(limit?: number): Promise<NewsPost[]> {
    return this.newsRepository.findPublished(limit);
  }

  async getNewsById(id: string): Promise<NewsPost | null> {
    return this.newsRepository.findById(id);
  }

  async getPublishedBySlug(slug: string): Promise<NewsPost | null> {
    const post = await this.newsRepository.findBySlug(slug);
    if (!post || !post.published) return null;
    return post;
  }

  async createNews(input: CreateNewsPostInput): Promise<NewsPost> {
    const existing = await this.newsRepository.findBySlug(input.slug);
    if (existing) {
      throw new NewsServiceError("Slug används redan.", "CONFLICT");
    }
    if (!input.body.trim()) {
      throw new NewsServiceError("Brödtext krävs.", "INVALID");
    }
    return this.newsRepository.create(input);
  }

  async updateNews(id: string, input: UpdateNewsPostInput): Promise<NewsPost> {
    if (input.slug) {
      const bySlug = await this.newsRepository.findBySlug(input.slug);
      if (bySlug && bySlug.id !== id) {
        throw new NewsServiceError("Slug används redan.", "CONFLICT");
      }
    }
    if (input.body !== undefined && !input.body.trim()) {
      throw new NewsServiceError("Brödtext får inte vara tom.", "INVALID");
    }
    const updated = await this.newsRepository.update(id, input);
    if (!updated) {
      throw new NewsServiceError("Nyheten hittades inte.", "NOT_FOUND");
    }
    return updated;
  }

  async deleteNews(id: string): Promise<void> {
    const deleted = await this.newsRepository.delete(id);
    if (!deleted) {
      throw new NewsServiceError("Nyheten hittades inte.", "NOT_FOUND");
    }
  }
}
