import { describe, it, expect } from "vitest";
import {
  validateCreateProductRequest,
  validateUpdateProductRequest,
} from "@/lib/api-contract/product";

describe("validateCreateProductRequest", () => {
  it("accepterar giltig produkt", () => {
    const result = validateCreateProductRequest({
      name: "Dirac fest",
      slug: "dirac-fest",
      categoryId: "cat-1",
      priceCents: 49900,
      description: "Fin",
      inStock: true,
      occasions: ["festligt"],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.slug).toBe("dirac-fest");
      expect(result.value.priceCents).toBe(49900);
    }
  });

  it("kräver name, slug, categoryId och priceCents", () => {
    const result = validateCreateProductRequest({});
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.join(" ")).toMatch(/name/);
      expect(result.errors.join(" ")).toMatch(/slug/);
      expect(result.errors.join(" ")).toMatch(/categoryId/);
      expect(result.errors.join(" ")).toMatch(/priceCents/);
    }
  });

  it("avvisar ogiltig slug", () => {
    const result = validateCreateProductRequest({
      name: "X",
      slug: "Ogiltig Slug!",
      categoryId: "c1",
      priceCents: 100,
    });
    expect(result.ok).toBe(false);
  });
});

describe("validateUpdateProductRequest", () => {
  it("kräver minst ett fält", () => {
    const result = validateUpdateProductRequest({});
    expect(result.ok).toBe(false);
  });

  it("accepterar partiell uppdatering", () => {
    const result = validateUpdateProductRequest({ name: "Nytt namn", inStock: false });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.name).toBe("Nytt namn");
      expect(result.value.inStock).toBe(false);
    }
  });

  it("accepterar stockQuantity och avvisar negativa värden", () => {
    const ok = validateUpdateProductRequest({ stockQuantity: 12 });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.value.stockQuantity).toBe(12);
    }
    const bad = validateUpdateProductRequest({ stockQuantity: -1 });
    expect(bad.ok).toBe(false);
  });
});
