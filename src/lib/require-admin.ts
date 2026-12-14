/**
 * Server-side guard för admin-API och sidor.
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isAdminSession } from "@/lib/admin-auth";

export async function requireAdminSession() {
  const session = await auth();
  if (!isAdminSession(session)) {
    return { ok: false as const, response: NextResponse.json({ errors: ["Ej behörig."] }, { status: 401 }) };
  }
  return { ok: true as const, session };
}
