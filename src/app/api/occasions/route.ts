/**
 * API: GET /api/occasions – lista tillfällen för wizarden.
 */

import { NextResponse } from "next/server";
import { occasionService } from "@/lib/core/services";
import type { OccasionDto, OccasionsResponse } from "@/lib/api-contract/types";
import type { Occasion } from "@/lib/core/types/occasion";
import { DEMO_OCCASIONS } from "@/lib/demo-occasions";

export const dynamic = "force-dynamic";

function toDto(o: Occasion): OccasionDto {
  return { id: o.id, name: o.name, slug: o.slug, imageUrl: o.imageUrl };
}

export async function GET() {
  let list: OccasionDto[] = [];
  try {
    const rows = await occasionService.getAllOccasions();
    list = rows.map(toDto);
  } catch (error) {
    console.error("GET /api/occasions (DB – använder demo-lista):", error);
  }
  if (list.length === 0) {
    list = DEMO_OCCASIONS;
  }
  const response: OccasionsResponse = { occasions: list };
  return NextResponse.json(response);
}
