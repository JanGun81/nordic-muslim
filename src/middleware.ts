/**
 * Skyddar /admin (utom login) och /api/admin med Auth.js.
 * Använder endast edge-säker auth.config (ingen Prisma).
 */

import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const path = req.nextUrl.pathname;
  const isLogin = path === "/admin/login" || path.startsWith("/admin/login/");
  const isAdminPage = path.startsWith("/admin") && !isLogin;
  const isAdminApi = path.startsWith("/api/admin");
  const isAdmin = req.auth?.user?.role === "ADMIN";

  if (isAdminPage && !isAdmin) {
    const login = new URL("/admin/login", req.nextUrl.origin);
    login.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(login);
  }

  if (isAdminApi && !isAdmin) {
    return NextResponse.json({ errors: ["Admininloggning krävs."] }, { status: 401 });
  }

  if (isLogin && isAdmin) {
    return NextResponse.redirect(new URL("/admin", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin", "/api/admin/:path*"],
};
