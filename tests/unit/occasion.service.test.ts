/**
 * Unit-tester för OccasionService.
 */

import { describe, it, expect, vi } from "vitest";
import { OccasionService } from "@/lib/core/services/occasion.service";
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
    findById: vi.fn(),
    findBySlug: vi.fn().mockResolvedValue(null),
    create: vi.fn(),
    update: vi.fn(),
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
});
