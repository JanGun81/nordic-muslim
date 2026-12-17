/**
 * Unit-tester för CategoryService.
 */

import { describe, it, expect, vi } from "vitest";
import { CategoryService, CategoryServiceError } from "@/lib/core/services/category.service";
import type { ICategoryRepository } from "@/lib/core/repositories/category.repository";
import type { Category } from "@/lib/core/types/category";

const catA: Category = {
  id: "a",
  name: "Baatis",
  slug: "baatis",
  description: null,
  createdAt: new Date("2025-01-01"),
  updatedAt: new Date("2025-01-01"),
};

const catB: Category = {
  id: "b",
  name: "Dirac",
  slug: "dirac",
  description: null,
  createdAt: new Date("2025-01-02"),
  updatedAt: new Date("2025-01-02"),
};

function createMockRepo(cats: Category[]): ICategoryRepository {
  return {
    findAllOrderedByName: vi.fn().mockResolvedValue(cats),
    findById: vi.fn().mockImplementation(async (id: string) => cats.find((c) => c.id === id) ?? null),
    findBySlug: vi.fn().mockImplementation(async (slug: string) => cats.find((c) => c.slug === slug) ?? null),
    create: vi.fn().mockResolvedValue(catA),
    update: vi.fn().mockResolvedValue(catA),
    delete: vi.fn().mockResolvedValue(true),
  };
}

describe("CategoryService", () => {
  it("getAllCategories returnerar listan från repository oförändrad", async () => {
    const repo = createMockRepo([catA, catB]);
    const service = new CategoryService(repo);

    const result = await service.getAllCategories();

    expect(repo.findAllOrderedByName).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(2);
    expect(result[0].slug).toBe("baatis");
    expect(result[1].slug).toBe("dirac");
  });

  it("createCategory skapar när slug är ledig", async () => {
    const repo = createMockRepo([catA]);
    vi.mocked(repo.findBySlug).mockResolvedValueOnce(null);
    const service = new CategoryService(repo);

    await service.createCategory({ name: "Ny", slug: "ny" });
    expect(repo.create).toHaveBeenCalled();
  });

  it("createCategory kastar CONFLICT om slug finns", async () => {
    const repo = createMockRepo([catA]);
    const service = new CategoryService(repo);

    await expect(
      service.createCategory({ name: "Baatis", slug: "baatis" }),
    ).rejects.toMatchObject({ code: "CONFLICT" } satisfies Partial<CategoryServiceError>);
  });

  it("deleteCategory kastar NOT_FOUND när kategorin saknas", async () => {
    const repo = createMockRepo([]);
    const service = new CategoryService(repo);

    await expect(service.deleteCategory("missing")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
