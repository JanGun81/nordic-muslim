/**
 * Admin-autentisering – verifierar e-post/lösenord mot repository.
 */

import bcrypt from "bcryptjs";
import type { IUserRepository } from "@/lib/core/repositories/user.repository";
import type { AdminUserSummary } from "@/lib/core/types/user";

export class AdminAuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  async verifyAdminCredentials(
    email: string,
    password: string,
  ): Promise<AdminUserSummary | null> {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password) {
      return null;
    }

    const user = await this.userRepository.findByEmail(normalized);
    if (!user || user.role !== "ADMIN" || !user.passwordHash) {
      return null;
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: "ADMIN",
    };
  }
}
