/**
 * Admin-auktorisering – rena helpers (testbara utan Next.js-request).
 */

export type SessionLike = {
  user?: {
    id?: string | null;
    email?: string | null;
    role?: string | null;
  } | null;
} | null;

export function isAdminSession(session: SessionLike): boolean {
  return session?.user?.role === "ADMIN" && Boolean(session.user.id || session.user.email);
}
