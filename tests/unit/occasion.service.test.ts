/**
 * Unit-tester för OccasionService.
 */

import { describe, it, expect, vi } from "vitest";
import { OccasionService, OccasionServiceError } from "@/lib/core/services/occasion.service";
import type { IOccasionRepository } from "@/lib/core/repositories/occasion.repository";
import type { Occasion } from "@/lib/core/types/occasion";

const vardag: Occasion = {
  id: "o1",
  name: "Vardag",
  slug: "vardag",
  sortOrder: 0,
  imageUrl: "/images/occasion-vardag.png",
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
};

function createMockRepo(rows: Occasion[]): IOccasionRepository {
  return {
    findAllOrdered: vi.fn().mockResolvedValue(rows),
    findById: vi.fn().mockImplementation(async (id: string) => rows.find((r) => r.id === id) ?? null),
    findBySlug: vi.fn().mockImplementation(async (slug: string) => rows.find((r) => r.slug === slug) ?? null),
    create: vi.fn().mockResolvedValue(vardag),
    update: vi.fn().mockResolvedValue(vardag),
    delete: vi.fn().mockResolvedValue(true),
  };
}

describe("OccasionService", () => {
  it("getAllOccasions returnerar listan från repository oförändrad", async () => {
    const repo = createMockRepo([vardag]);
    const service = new OccasionService(repo);

    const result = await service.getAllOccasions();

    expect(repo.findAllOrdered).toHaveBeenCalledTimes(1);
    expect(result).toEqual([vardag]);
  });

  it("createOccasion kastar CONFLICT om slug finns", async () => {
    const repo = createMockRepo([vardag]);
    const service = new OccasionService(repo);

    await expect(
      service.createOccasion({ name: "Vardag", slug: "vardag" }),
    ).rejects.toMatchObject({ code: "CONFLICT" } satisfies Partial<OccasionServiceError>);
  });

  it("updateOccasion kastar NOT_FOUND när tillfället saknas", async () => {
    const repo = createMockRepo([]);
    vi.mocked(repo.update).mockResolvedValueOnce(null);
    const service = new OccasionService(repo);

    await expect(service.updateOccasion("missing", { name: "X" })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});
