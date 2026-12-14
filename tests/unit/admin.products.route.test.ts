/**
 * Unit-tester för admin produkt-API-routes (mockad session + service).
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireAdminSessionMock, productServiceMock } = vi.hoisted(() => ({
  requireAdminSessionMock: vi.fn(),
  productServiceMock: {
    getAllProducts: vi.fn(),
    createProduct: vi.fn(),
    updateProduct: vi.fn(),
    deleteProduct: vi.fn(),
  },
}));

vi.mock("@/lib/require-admin", () => ({
  requireAdminSession: requireAdminSessionMock,
}));

vi.mock("@/lib/core/services", () => ({
  productService: productServiceMock,
}));

import { GET, POST } from "@/app/api/admin/products/route";
import { DELETE, PATCH } from "@/app/api/admin/products/[id]/route";
import { NextResponse } from "next/server";

const sampleProduct = {
  id: "p1",
  name: "Test",
  slug: "test",
  description: null,
  priceCents: 1000,
  imageUrl: null,
  categoryId: "cat-1",
  inStock: true,
  occasions: [],
  createdAt: new Date("2025-01-01"),
  updatedAt: new Date("2025-01-01"),
  category: { id: "cat-1", name: "Dirac", slug: "dirac" },
  variants: [],
};

describe("GET/POST /api/admin/products", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returnerar 401 utan admin-session", async () => {
    requireAdminSessionMock.mockResolvedValue({
      ok: false,
      response: NextResponse.json({ errors: ["Ej behörig."] }, { status: 401 }),
    });
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("listar produkter för admin", async () => {
    requireAdminSessionMock.mockResolvedValue({ ok: true, session: {} });
    productServiceMock.getAllProducts.mockResolvedValue([sampleProduct]);
    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.products).toHaveLength(1);
    expect(body.products[0].slug).toBe("test");
  });

  it("skapar produkt", async () => {
    requireAdminSessionMock.mockResolvedValue({ ok: true, session: {} });
    productServiceMock.createProduct.mockResolvedValue({ ok: true, product: sampleProduct });
    const res = await POST(
      new Request("http://localhost/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test",
          categoryId: "cat-1",
          priceCents: 1000,
        }),
      }),
    );
    expect(res.status).toBe(201);
  });
});

describe("PATCH/DELETE /api/admin/products/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdminSessionMock.mockResolvedValue({ ok: true, session: {} });
  });

  it("uppdaterar produkt", async () => {
    productServiceMock.updateProduct.mockResolvedValue({ ok: true, product: sampleProduct });
    const res = await PATCH(
      new Request("http://localhost/api/admin/products/p1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test" }),
      }),
      { params: Promise.resolve({ id: "p1" }) },
    );
    expect(res.status).toBe(200);
  });

  it("tar bort produkt", async () => {
    productServiceMock.deleteProduct.mockResolvedValue({ ok: true });
    const res = await DELETE(new Request("http://localhost/api/admin/products/p1"), {
      params: Promise.resolve({ id: "p1" }),
    });
    expect(res.status).toBe(200);
  });
});
