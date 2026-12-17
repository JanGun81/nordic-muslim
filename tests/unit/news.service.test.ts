import { describe, expect, it, vi } from "vitest";
import { NewsService, NewsServiceError } from "@/lib/core/services/news.service";
import type { INewsRepository } from "@/lib/core/repositories/news.repository";
import type { NewsPost } from "@/lib/core/types/news";

const sample: NewsPost = {
  id: "n1",
  title: "Hej",
  slug: "hej",
  excerpt: "kort",
  body: "lång text",
  imageUrl: null,
  published: true,
  publishedAt: new Date("2026-01-01"),
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
};

function mockRepo(overrides?: Partial<INewsRepository>): INewsRepository {
  return {
    findAll: vi.fn().mockResolvedValue([sample]),
    findPublished: vi.fn().mockResolvedValue([sample]),
    findById: vi.fn().mockResolvedValue(sample),
    findBySlug: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue(sample),
    update: vi.fn().mockResolvedValue(sample),
    delete: vi.fn().mockResolvedValue(true),
    ...overrides,
  };
}

describe("NewsService", () => {
  it("skapar nyhet", async () => {
    const repo = mockRepo();
    const service = new NewsService(repo);
    const created = await service.createNews({
      title: "Hej",
      slug: "hej",
      body: "lång text",
      published: true,
    });
    expect(created.slug).toBe("hej");
    expect(repo.create).toHaveBeenCalled();
  });

  it("avvisar dubbel slug", async () => {
    const repo = mockRepo({ findBySlug: vi.fn().mockResolvedValue(sample) });
    const service = new NewsService(repo);
    await expect(
      service.createNews({ title: "Hej", slug: "hej", body: "x" }),
    ).rejects.toBeInstanceOf(NewsServiceError);
  });

  it("returnerar endast publicerad via slug", async () => {
    const draft = { ...sample, published: false };
    const repo = mockRepo({ findBySlug: vi.fn().mockResolvedValue(draft) });
    const service = new NewsService(repo);
    await expect(service.getPublishedBySlug("hej")).resolves.toBeNull();
  });
});
