/**
 * Unit-tester för ProductService – TDD-vänligt.
 * Använder ett mock-repository så att vi inte behöver databas.
 */

import { describe, it, expect, vi } from "vitest";
import { ProductService } from "@/lib/core/services/product.service";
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

  it("createProduct avvisar dubbel slug", async () => {
    const repo = createMockRepo();
    const service = new ProductService(repo);

    const result = await service.createProduct({
      name: "Ny",
      slug: "test-dirac",
      description: null,
      priceCents: 1000,
      imageUrl: null,
      categoryId: "cat-1",
      inStock: true,
      stockQuantity: 1,
      occasions: [],
    });

    expect(result.ok).toBe(false);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it("createProduct skapar när slug är ledig", async () => {
    const repo = createMockRepo();
    vi.mocked(repo.findBySlug).mockResolvedValueOnce(null);
    const service = new ProductService(repo);

    const input = {
      name: "Ny",
      slug: "ny-produkt",
      description: null,
      priceCents: 1000,
      imageUrl: null,
      categoryId: "cat-1",
      inStock: true,
      stockQuantity: 1,
      occasions: ["vardag"],
    };
    const result = await service.createProduct(input);

    expect(result.ok).toBe(true);
    expect(repo.create).toHaveBeenCalledWith(input);
  });

  it("updateProduct returnerar fel när produkten saknas", async () => {
    const repo = createMockRepo();
    vi.mocked(repo.update).mockResolvedValueOnce(null);
    const service = new ProductService(repo);

    const result = await service.updateProduct("saknas", { name: "X" });
    expect(result.ok).toBe(false);
  });

  it("deleteProduct anropar repository", async () => {
    const repo = createMockRepo();
    const service = new ProductService(repo);

    const result = await service.deleteProduct("1");
    expect(result.ok).toBe(true);
    expect(repo.delete).toHaveBeenCalledWith("1");
  });
});

