import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/admin/images/route";

const { requireAdminSessionMock, listImagesMock } = vi.hoisted(() => ({
  requireAdminSessionMock: vi.fn(),
  listImagesMock: vi.fn(),
}));

vi.mock("@/lib/admin-session", () => ({
  requireAdminSession: requireAdminSessionMock,
}));

vi.mock("@/lib/core/services/image-library.service", () => ({
  ImageLibraryService: class {
    listImages = listImagesMock;
  },
}));

describe("GET /api/admin/images", () => {
  beforeEach(() => {
    requireAdminSessionMock.mockReset();
    listImagesMock.mockReset();
    requireAdminSessionMock.mockResolvedValue({
      ok: true,
      session: { user: { id: "a1", email: "admin@x", role: "ADMIN" } },
    });
  });

  it("kräver admin", async () => {
    requireAdminSessionMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      errors: ["Admininloggning krävs."],
    });
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("returnerar bildlista", async () => {
    listImagesMock.mockResolvedValue([{ imageUrl: "/images/a.jpg", name: "a.jpg" }]);
    const res = await GET();
    expect(res.status).toBe(200);
    const json = (await res.json()) as { images: { imageUrl: string }[] };
    expect(json.images[0]?.imageUrl).toBe("/images/a.jpg");
  });
});
