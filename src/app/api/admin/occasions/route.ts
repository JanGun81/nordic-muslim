/**
 * API: admin tillfällen + skapa tillfälle.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import { validateCreateOccasionRequest } from "@/lib/api-contract/catalog";
import { occasionService } from "@/lib/core/services";
import { OccasionServiceError } from "@/lib/core/services/occasion.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const occasions = await occasionService.getAllOccasions();
  return NextResponse.json({ occasions });
}

export async function POST(request: Request) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: ["Ogiltig JSON."] }, { status: 400 });
  }

  const parsed = validateCreateOccasionRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  try {
    const occasion = await occasionService.createOccasion(parsed.value);
    return NextResponse.json({ occasion }, { status: 201 });
  } catch (error) {
    if (error instanceof OccasionServiceError) {
      const status = error.code === "CONFLICT" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("POST /api/admin/occasions:", error);
    return NextResponse.json({ errors: ["Kunde inte skapa tillfälle."] }, { status: 500 });
  }
}
