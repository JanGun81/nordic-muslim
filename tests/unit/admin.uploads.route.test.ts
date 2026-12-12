import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/admin/uploads/route";

const { requireAdminSessionMock, saveImageMock } = vi.hoisted(() => ({
  requireAdminSessionMock: vi.fn(),
  saveImageMock: vi.fn(),
}));

vi.mock("@/lib/admin-session", () => ({
  requireAdminSession: requireAdminSessionMock,
}));

vi.mock("@/lib/core/services/image-upload.service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/core/services/image-upload.service")>(
    "@/lib/core/services/image-upload.service",
  );
  return {
    ...actual,
    ImageUploadService: class {
      saveImage = saveImageMock;
    },
  };
});

describe("POST /api/admin/uploads", () => {
  beforeEach(() => {
    requireAdminSessionMock.mockReset();
    saveImageMock.mockReset();
    requireAdminSessionMock.mockResolvedValue({
      ok: true,
      session: { user: { id: "a1", email: "admin@x", role: "ADMIN" } },
    });
  });

  it("kräver admin-session", async () => {
    requireAdminSessionMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      errors: ["Admininloggning krävs."],
    });
    const res = await POST(new Request("http://localhost/api/admin/uploads", { method: "POST" }));
    expect(res.status).toBe(401);
  });

  it("sparar fil och returnerar imageUrl", async () => {
    saveImageMock.mockResolvedValue({
      imageUrl: "/images/uploads/e2e-tiny-abc.png",
      absolutePath: "/tmp/e2e-tiny-abc.png",
    });
    const form = new FormData();
    form.append("file", new File([Uint8Array.from([1, 2, 3])], "e2e-tiny.png", { type: "image/png" }));
    const res = await POST(
      new Request("http://localhost/api/admin/uploads", { method: "POST", body: form }),
    );
    expect(res.status).toBe(201);
    const json = (await res.json()) as { imageUrl: string };
    expect(json.imageUrl).toBe("/images/uploads/e2e-tiny-abc.png");
    expect(saveImageMock).toHaveBeenCalled();
  });

  it("kräver file-fält", async () => {
    const res = await POST(
      new Request("http://localhost/api/admin/uploads", {
        method: "POST",
        body: new FormData(),
      }),
    );
    expect(res.status).toBe(400);
  });
});
