/**
 * API: lista bilder i public/images för admin-biblioteket.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import { ImageLibraryService } from "@/lib/core/services/image-library.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  try {
    const images = await new ImageLibraryService().listImages();
    return NextResponse.json({ images });
  } catch (error) {
    console.error("GET /api/admin/images:", error);
    return NextResponse.json({ errors: ["Kunde inte lista bilder."] }, { status: 500 });
  }
}
