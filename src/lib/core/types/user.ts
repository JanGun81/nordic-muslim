/**
 * Domänmodell för användare – ramverksoberoende.
 */

export type UserRoleName = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string | null;
  role: UserRoleName;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminUserSummary {
  id: string;
  email: string;
  name: string | null;
  role: "ADMIN";
}
