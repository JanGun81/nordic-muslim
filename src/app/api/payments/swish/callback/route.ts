import { NextResponse } from "next/server";
import { checkoutService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

/** Swish anropar den här adressen när kunden godkänt eller avbrutit. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const id = (body as { id?: unknown }).id;
  if (typeof id !== "string" || id.trim().length === 0) {
    return NextResponse.json({ ok: true });
  }

  try {
    await checkoutService.confirmSwish(id.trim());
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
