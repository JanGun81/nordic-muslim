import { describe, it, expect, vi } from "vitest";
import bcrypt from "bcryptjs";
import { AdminAuthService } from "@/lib/core/services/admin-auth.service";
import type { IUserRepository } from "@/lib/core/repositories/user.repository";
import type { User } from "@/lib/core/types/user";

function createUser(overrides: Partial<User> = {}): User {
  return {
    id: "u1",
    email: "admin@example.com",
    name: "Admin",
    passwordHash: bcrypt.hashSync("hemligt", 4),
    role: "ADMIN",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function createMockRepo(user: User | null): IUserRepository {
  return {
    findByEmail: vi.fn().mockResolvedValue(user),
    findById: vi.fn().mockResolvedValue(user),
    upsertAdmin: vi.fn(),
  };
}

describe("AdminAuthService", () => {
  it("returnerar admin vid giltiga credentials", async () => {
    const user = createUser();
    const repo = createMockRepo(user);
    const service = new AdminAuthService(repo);

    const result = await service.verifyAdminCredentials("admin@example.com", "hemligt");

    expect(repo.findByEmail).toHaveBeenCalledWith("admin@example.com");
    expect(result).toEqual({
      id: "u1",
      email: "admin@example.com",
      name: "Admin",
      role: "ADMIN",
    });
  });

  it("normaliserar e-post till lower-case", async () => {
    const user = createUser();
    const repo = createMockRepo(user);
    const service = new AdminAuthService(repo);

    await service.verifyAdminCredentials("  Admin@Example.com ", "hemligt");

    expect(repo.findByEmail).toHaveBeenCalledWith("admin@example.com");
  });

  it("returnerar null vid fel lösenord", async () => {
    const service = new AdminAuthService(createMockRepo(createUser()));
    const result = await service.verifyAdminCredentials("admin@example.com", "fel");
    expect(result).toBeNull();
  });

  it("returnerar null om användaren inte är ADMIN", async () => {
    const service = new AdminAuthService(createMockRepo(createUser({ role: "CUSTOMER" })));
    const result = await service.verifyAdminCredentials("admin@example.com", "hemligt");
    expect(result).toBeNull();
  });

  it("returnerar null om användaren saknas", async () => {
    const service = new AdminAuthService(createMockRepo(null));
    const result = await service.verifyAdminCredentials("admin@example.com", "hemligt");
    expect(result).toBeNull();
  });
});
