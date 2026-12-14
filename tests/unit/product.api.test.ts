/**
 * Unit-tester för admin produkt-API-validering.
 */

import { describe, expect, it } from "vitest";
import { validateCreateProductRequest, validateUpdateProductRequest } from "@/lib/api-contract/product";

describe("validateCreateProductRequest", () => {
  it("godkänner giltig produkt och härleder slug från name", () => {
    const result = validateCreateProductRequest({
      name: "Ny Dirac",
      categoryId: "cat-1",
      priceCents: 45000,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.slug).toBe("ny-dirac");
      expect(result.value.inStock).toBe(true);
      expect(result.value.occasions).toEqual([]);
    }
  });

  it("avvisar saknade fält", () => {
    const result = validateCreateProductRequest({});
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.includes("name"))).toBe(true);
      expect(result.errors.some((e) => e.includes("categoryId"))).toBe(true);
      expect(result.errors.some((e) => e.includes("priceCents"))).toBe(true);
    }
  });

  it("avvisar ogiltig slug", () => {
    const result = validateCreateProductRequest({
      name: "Test",
      slug: "Bad Slug!",
      categoryId: "cat-1",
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

  it("godkänner partiell uppdatering", () => {
    const result = validateUpdateProductRequest({ name: "Uppdaterad", priceCents: 12000 });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.name).toBe("Uppdaterad");
      expect(result.value.priceCents).toBe(12000);
    }
  });
});
