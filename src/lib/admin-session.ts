/**
 * Hjälpare för admin-session i API-routes och serverkomponenter.
 */

import { auth } from "@/lib/auth";

export async function getAdminSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return null;
  }
  return session;
}

export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false as const, status: 401 as const, errors: ["Admininloggning krävs."] };
  }
  return { ok: true as const, session };
}
