/**
 * Auth.js (NextAuth v5) – credentials för admin-yta (ADM-001).
 * JWT-session; ingen Prisma-adapter krävs för credentials.
 */

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/lib/auth.config";
import { adminAuthService } from "@/lib/core/services";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      id: "admin-credentials",
      name: "Admin",
      credentials: {
        email: { label: "E-post", type: "email" },
        password: { label: "Lösenord", type: "password" },
      },
      async authorize(credentials) {
        const email = typeof credentials?.email === "string" ? credentials.email : "";
        const password = typeof credentials?.password === "string" ? credentials.password : "";
        const admin = await adminAuthService.verifyAdminCredentials(email, password);
        if (!admin) {
          return null;
        }
        return {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: "ADMIN" as const,
        };
      },
    }),
  ],
});
