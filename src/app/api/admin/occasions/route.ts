import { NextResponse } from "next/server";
import { validateCreateOccasion } from "@/lib/api-contract/catalog";
import type { AdminErrorBody } from "@/lib/api-contract/types";
import { occasionService } from "@/lib/core/services";
import { requireAdminSession } from "@/lib/require-admin";

export async function GET() {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }
  const occasions = await occasionService.getAllOccasions();
  return NextResponse.json({ occasions });
}

export async function POST(request: Request) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return gate.response;
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: ["Ogiltig JSON."] } satisfies AdminErrorBody, { status: 400 });
  }
  const validated = validateCreateOccasion(body);
  if (!validated.ok) {
    return NextResponse.json({ errors: validated.errors } satisfies AdminErrorBody, { status: 400 });
  }
  const result = await occasionService.createOccasion(validated.value);
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors } satisfies AdminErrorBody, { status: 400 });
  }
  return NextResponse.json({ occasion: result.occasion }, { status: 201 });
}
