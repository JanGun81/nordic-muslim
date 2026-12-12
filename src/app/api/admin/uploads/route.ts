/**
 * API: admin bilduppladdning → public/images/uploads + imageUrl.
 */

import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-session";
import {
  ImageUploadService,
  ImageUploadServiceError,
} from "@/lib/core/services/image-upload.service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const gate = await requireAdminSession();
  if (!gate.ok) {
    return NextResponse.json({ errors: gate.errors }, { status: gate.status });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ errors: ["Ogiltig uppladdning."] }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ errors: ["Fältet file saknas."] }, { status: 400 });
  }

  const mimeType = file.type || "application/octet-stream";
  const bytes = Buffer.from(await file.arrayBuffer());

  try {
    const service = new ImageUploadService();
    const saved = await service.saveImage({
      bytes,
      mimeType,
      originalName: file.name || "bild",
    });
    return NextResponse.json({ imageUrl: saved.imageUrl }, { status: 201 });
  } catch (error) {
    if (error instanceof ImageUploadServiceError) {
      const status =
        error.code === "TOO_LARGE" ? 413 : error.code === "UNSUPPORTED" ? 415 : 400;
      return NextResponse.json({ errors: [error.message] }, { status });
    }
    console.error("POST /api/admin/uploads:", error);
    return NextResponse.json({ errors: ["Kunde inte spara bilden."] }, { status: 500 });
  }
}
