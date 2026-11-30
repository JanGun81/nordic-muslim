import { NextResponse } from "next/server";
import { checkoutService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(checkoutService.availableMethods());
}
