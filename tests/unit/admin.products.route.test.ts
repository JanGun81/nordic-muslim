import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "@/app/api/admin/products/route";
import { PATCH, DELETE } from "@/app/api/admin/products/[id]/route";

const {
  requireAdminSessionMock,
  getAllProductsMock,
  createProductMock,
  getProductByIdMock,
  updateProductMock,
  deleteProductMock,
} = vi.hoisted(() => ({
  requireAdminSessionMock: vi.fn(),
  getAllProductsMock: vi.fn(),
  createProductMock: vi.fn(),
  getProductByIdMock: vi.fn(),
  updateProductMock: vi.fn(),
  deleteProductMock: vi.fn(),
}));

vi.mock("@/lib/admin-session", () => ({
  requireAdminSession: requireAdminSessionMock,
}));

vi.mock("@/lib/core/services", () => ({
  productService: {
    getAllProducts: getAllProductsMock,
    createProduct: createProductMock,
    getProductById: getProductByIdMock,
    updateProduct: updateProductMock,
    deleteProduct: deleteProductMock,
  },
}));

const sampleProduct = {
  id: "p1",
  name: "Test",
  slug: "test",
  description: null,
  priceCents: 10000,
  imageUrl: null,
  categoryId: "c1",
  inStock: true,
  stockQuantity: 7,
  occasions: [],
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  category: { id: "c1", name: "Dirac", slug: "dirac" },
  variants: [],
};

describe("Admin product API", () => {
  beforeEach(() => {
    requireAdminSessionMock.mockReset();
    getAllProductsMock.mockReset();
    createProductMock.mockReset();
    getProductByIdMock.mockReset();
    updateProductMock.mockReset();
    deleteProductMock.mockReset();
    requireAdminSessionMock.mockResolvedValue({
      ok: true,
      session: { user: { id: "a1", email: "admin@x", role: "ADMIN" } },
    });
  });

  it("GET /api/admin/products returnerar 401 utan session", async () => {
    requireAdminSessionMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      errors: ["Admininloggning krävs."],
    });
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/products listar produkter", async () => {
    getAllProductsMock.mockResolvedValue([sampleProduct]);
    const res = await GET();
    expect(res.status).toBe(200);
    const json = (await res.json()) as { products: { slug: string; stockQuantity: number }[] };
    expect(json.products[0]?.slug).toBe("test");
    expect(json.products[0]?.stockQuantity).toBe(7);
  });

  it("POST /api/admin/products skapar produkt", async () => {
    createProductMock.mockResolvedValue(sampleProduct);
    const res = await POST(
      new Request("http://localhost/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test",
          slug: "test",
          categoryId: "c1",
          priceCents: 10000,
        }),
      }),
    );
    expect(res.status).toBe(201);
    expect(createProductMock).toHaveBeenCalled();
  });

  it("POST validerar body", async () => {
    const res = await POST(
      new Request("http://localhost/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "" }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("PATCH /api/admin/products/[id] uppdaterar", async () => {
    updateProductMock.mockResolvedValue({ ...sampleProduct, name: "Nytt" });
    const res = await PATCH(
      new Request("http://localhost/api/admin/products/p1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Nytt" }),
      }),
      { params: Promise.resolve({ id: "p1" }) },
    );
    expect(res.status).toBe(200);
    const json = (await res.json()) as { product: { name: string } };
    expect(json.product.name).toBe("Nytt");
  });

  it("DELETE /api/admin/products/[id] tar bort", async () => {
    deleteProductMock.mockResolvedValue(undefined);
    const res = await DELETE(new Request("http://localhost/api/admin/products/p1"), {
      params: Promise.resolve({ id: "p1" }),
    });
    expect(res.status).toBe(200);
    expect(deleteProductMock).toHaveBeenCalledWith("p1");
  });
});
