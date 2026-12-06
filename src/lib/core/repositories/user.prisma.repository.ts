/**
 * Prisma-implementation av IUserRepository.
 */

import { prisma } from "@/lib/db";
import type { IUserRepository } from "./user.repository";
import type { User, UserRoleName } from "@/lib/core/types/user";

function mapRow(row: {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string | null;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    passwordHash: row.passwordHash,
    role: row.role as UserRoleName,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaUserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    const row = await prisma.user.findUnique({ where: { email } });
    return row ? mapRow(row) : null;
  }

  async findById(id: string): Promise<User | null> {
    const row = await prisma.user.findUnique({ where: { id } });
    return row ? mapRow(row) : null;
  }

  async upsertAdmin(input: {
    email: string;
    name: string | null;
    passwordHash: string;
  }): Promise<User> {
    const row = await prisma.user.upsert({
      where: { email: input.email },
      create: {
        email: input.email,
        name: input.name,
        passwordHash: input.passwordHash,
        role: "ADMIN",
      },
      update: {
        name: input.name,
        passwordHash: input.passwordHash,
        role: "ADMIN",
      },
    });
    return mapRow(row);
  }
}
