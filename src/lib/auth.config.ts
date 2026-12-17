/**
 * Edge-säker Auth.js-konfiguration (används av middleware).
 * Credentials/Prisma ligger i auth.ts – inte här.
 */

import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  providers: [],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      const isLogin = path === "/admin/login" || path.startsWith("/admin/login/");
      const isAdminArea = path.startsWith("/admin") && !isLogin;
      const isAdminApi = path.startsWith("/api/admin");
      if (!isAdminArea && !isAdminApi) {
        return true;
      }
      return auth?.user?.role === "ADMIN";
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "CUSTOMER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
        session.user.role = token.role === "ADMIN" ? "ADMIN" : "CUSTOMER";
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
