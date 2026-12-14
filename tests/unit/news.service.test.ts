import { describe, expect, it, vi } from "vitest";
import { NewsService } from "@/lib/core/services/news.service";
import type { INewsRepository } from "@/lib/core/repositories/news.repository";
import type { NewsPost } from "@/lib/core/types/news";

const post: NewsPost = {
  id: "n1",
  title: "Välkommen",
  slug: "valkommen",
  body: "Butiken är öppen.",
  published: true,
  createdAt: new Date("2026-12-14"),
  updatedAt: new Date("2026-12-14"),
};

function repo(): INewsRepository {
  return {
    findPublished: vi.fn().mockResolvedValue([post]),
    findAll: vi.fn(),
    findBySlug: vi.fn().mockResolvedValue(null),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
}

describe("NewsService", () => {
  it("listPublished läser bara publicerade rader från repository", async () => {
    const news = repo();
    const service = new NewsService(news);
    const result = await service.listPublished();
    expect(news.findPublished).toHaveBeenCalledTimes(1);
    expect(result).toEqual([post]);
  });

  it("createPost avvisar upptagen slug", async () => {
    const news = repo();
    vi.mocked(news.findBySlug).mockResolvedValue(post);
    const service = new NewsService(news);
    const result = await service.createPost({
      title: "Annan",
      slug: "valkommen",
      body: "Text",
      published: true,
    });
    expect(result.ok).toBe(false);
    expect(news.create).not.toHaveBeenCalled();
  });
});
