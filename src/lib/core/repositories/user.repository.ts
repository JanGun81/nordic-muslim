/**
 * Repository-gränssnitt för användare.
 * Affärslogiken beror på detta – inte på Prisma.
 */

import type { User } from "@/lib/core/types/user";

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  upsertAdmin(input: {
    email: string;
    name: string | null;
    passwordHash: string;
  }): Promise<User>;
}
