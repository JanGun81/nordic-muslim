/**
 * API: admin hämta/uppdatera/ta bort tillfälle.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import { validateUpdateOccasionRequest } from "@/lib/api-contract/catalog";
import { occasionService } from "@/lib/core/services";
import { OccasionServiceError } from "@/lib/core/services/occasion.service";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const { id } = await context.params;
  const occasion = await occasionService.getOccasionById(id);
  if (!occasion) {
    return NextResponse.json({ occasion: null }, { status: 404 });
  }
  return NextResponse.json({ occasion });
}

export async function PATCH(request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: ["Ogiltig JSON."] }, { status: 400 });
  }

  const parsed = validateUpdateOccasionRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  try {
    const occasion = await occasionService.updateOccasion(id, parsed.value);
    return NextResponse.json({ occasion });
  } catch (error) {
    if (error instanceof OccasionServiceError) {
      const status =
        error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("PATCH /api/admin/occasions/[id]:", error);
    return NextResponse.json({ errors: ["Kunde inte uppdatera tillfälle."] }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  const { id } = await context.params;
  try {
    await occasionService.deleteOccasion(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof OccasionServiceError) {
      const status = error.code === "NOT_FOUND" ? 404 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("DELETE /api/admin/occasions/[id]:", error);
    return NextResponse.json({ errors: ["Kunde inte ta bort tillfälle."] }, { status: 500 });
  }
}
