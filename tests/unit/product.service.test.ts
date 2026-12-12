/**
 * Unit-tester för ProductService – TDD-vänligt.
 * Använder ett mock-repository så att vi inte behöver databas.
 */

import { describe, it, expect, vi } from "vitest";
import { ProductService, ProductServiceError } from "@/lib/core/services/product.service";
import type { IProductRepository } from "@/lib/core/repositories/product.repository";
import type { ProductWithCategory } from "@/lib/core/types/product";

const mockProduct: ProductWithCategory = {
  id: "1",
  name: "Test Dirac",
  slug: "test-dirac",
  description: "En vacker dirac",
  priceCents: 29900,
  imageUrl: null,
  categoryId: "cat-1",
  inStock: true,
  stockQuantity: 3,
  occasions: [],
  createdAt: new Date("2025-01-01"),
  updatedAt: new Date("2025-01-01"),
  category: { id: "cat-1", name: "Dirac", slug: "dirac" },
  variants: [],
};

function createMockRepo(): IProductRepository {
  return {
    findAll: vi.fn().mockResolvedValue([mockProduct]),
    findById: vi.fn().mockResolvedValue(mockProduct),
    findBySlug: vi.fn().mockResolvedValue(mockProduct),
    findByCategoryId: vi.fn().mockResolvedValue([mockProduct]),
    create: vi.fn().mockResolvedValue(mockProduct),
    update: vi.fn().mockResolvedValue(mockProduct),
    delete: vi.fn().mockResolvedValue(true),
  };
}

describe("ProductService", () => {
  it("getAllProducts returnerar alla produkter från repository", async () => {
    const repo = createMockRepo();
    const service = new ProductService(repo);

    const result = await service.getAllProducts();

    expect(repo.findAll).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Test Dirac");
    expect(result[0].priceCents).toBe(29900);
  });

  it("getProductById returnerar produkt eller null", async () => {
    const repo = createMockRepo();
    const service = new ProductService(repo);

    const found = await service.getProductById("1");
    expect(found).not.toBeNull();
    expect(found?.slug).toBe("test-dirac");

    vi.mocked(repo.findById).mockResolvedValueOnce(null);
    const notFound = await service.getProductById("none");
    expect(notFound).toBeNull();
  });

  it("getProductBySlug returnerar produkt via repository", async () => {
    const repo = createMockRepo();
    const service = new ProductService(repo);

    const found = await service.getProductBySlug("test-dirac");
    expect(repo.findBySlug).toHaveBeenCalledWith("test-dirac");
    expect(found?.name).toBe("Test Dirac");
  });

  it("getProductsByCategory anropar repository med categoryId", async () => {
    const repo = createMockRepo();
    const service = new ProductService(repo);

    await service.getProductsByCategory("cat-1");

    expect(repo.findByCategoryId).toHaveBeenCalledWith("cat-1");
  });

  it("createProduct skapar via repository när slug är ledig", async () => {
    const repo = createMockRepo();
    vi.mocked(repo.findBySlug).mockResolvedValueOnce(null);
    const service = new ProductService(repo);

    const created = await service.createProduct({
      name: "Ny",
      slug: "ny-produkt",
      categoryId: "cat-1",
      priceCents: 10000,
    });

    expect(repo.create).toHaveBeenCalled();
    expect(created.slug).toBe("test-dirac");
  });

  it("createProduct kastar CONFLICT om slug finns", async () => {
    const repo = createMockRepo();
    const service = new ProductService(repo);

    await expect(
      service.createProduct({
        name: "Ny",
        slug: "test-dirac",
        categoryId: "cat-1",
        priceCents: 10000,
      }),
    ).rejects.toMatchObject({ code: "CONFLICT" } satisfies Partial<ProductServiceError>);
  });

  it("updateProduct uppdaterar och returnerar produkt", async () => {
    const repo = createMockRepo();
    vi.mocked(repo.findBySlug).mockResolvedValueOnce(null);
    const service = new ProductService(repo);

    const updated = await service.updateProduct("1", { name: "Uppdaterad" });
    expect(repo.update).toHaveBeenCalledWith("1", { name: "Uppdaterad" });
    expect(updated.id).toBe("1");
  });

  it("updateProduct kastar NOT_FOUND när produkten saknas", async () => {
    const repo = createMockRepo();
    vi.mocked(repo.update).mockResolvedValueOnce(null);
    const service = new ProductService(repo);

    await expect(service.updateProduct("missing", { name: "X" })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("deleteProduct tar bort befintlig produkt", async () => {
    const repo = createMockRepo();
    const service = new ProductService(repo);

    await service.deleteProduct("1");
    expect(repo.delete).toHaveBeenCalledWith("1");
  });

  it("deleteProduct kastar NOT_FOUND när produkten saknas", async () => {
    const repo = createMockRepo();
    vi.mocked(repo.findById).mockResolvedValueOnce(null);
    const service = new ProductService(repo);

    await expect(service.deleteProduct("missing")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
