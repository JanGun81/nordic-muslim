import { describe, expect, it } from "vitest";
import { toAdminProductDto, toProductDto } from "@/lib/product-dto";
import type { ProductWithCategory } from "@/lib/core/types/product";

const sample: ProductWithCategory = {
  id: "p1",
  name: "Test",
  slug: "test",
  description: null,
  priceCents: 10000,
  imageUrl: null,
  categoryId: "c1",
  inStock: true,
  stockQuantity: 15,
  occasions: ["vardag"],
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  category: { id: "c1", name: "Dirac", slug: "dirac" },
  variants: [],
};

describe("product DTO mapping", () => {
  it("publik DTO inkluderar inte stockQuantity", () => {
    const dto = toProductDto(sample);
    expect(dto).not.toHaveProperty("stockQuantity");
    expect(dto.slug).toBe("test");
  });

  it("admin DTO inkluderar stockQuantity", () => {
    const dto = toAdminProductDto(sample);
    expect(dto.stockQuantity).toBe(15);
  });
});
