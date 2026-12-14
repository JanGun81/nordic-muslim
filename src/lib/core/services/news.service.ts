import type { INewsRepository } from "@/lib/core/repositories/news.repository";
import type { CreateNewsInput, NewsPost, UpdateNewsInput } from "@/lib/core/types/news";

export type NewsWriteResult = { ok: true; post: NewsPost } | { ok: false; errors: string[] };

export class NewsService {
  constructor(private readonly newsRepository: INewsRepository) {}

  async listPublished(): Promise<NewsPost[]> {
    return this.newsRepository.findPublished();
  }

  async listAll(): Promise<NewsPost[]> {
    return this.newsRepository.findAll();
  }

  async createPost(input: CreateNewsInput): Promise<NewsWriteResult> {
    const existing = await this.newsRepository.findBySlug(input.slug);
    if (existing) {
      return { ok: false, errors: [`Slug "${input.slug}" används redan.`] };
    }
    const post = await this.newsRepository.create(input);
    return { ok: true, post };
  }

  async updatePost(id: string, input: UpdateNewsInput): Promise<NewsWriteResult> {
    if (input.slug) {
      const existing = await this.newsRepository.findBySlug(input.slug);
      if (existing && existing.id !== id) {
        return { ok: false, errors: [`Slug "${input.slug}" används redan.`] };
      }
    }
    const post = await this.newsRepository.update(id, input);
    if (!post) {
      return { ok: false, errors: ["Nyheten hittades inte."] };
    }
    return { ok: true, post };
  }

  async deletePost(id: string): Promise<{ ok: true } | { ok: false; errors: string[] }> {
    const deleted = await this.newsRepository.delete(id);
    if (!deleted) {
      return { ok: false, errors: ["Nyheten hittades inte."] };
    }
    return { ok: true };
  }
}
