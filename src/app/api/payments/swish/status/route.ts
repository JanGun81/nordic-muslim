import { NextResponse } from "next/server";
import type { CreateOrderErrorBody } from "@/lib/api-contract/types";
import { checkoutService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const orderId = new URL(request.url).searchParams.get("orderId")?.trim() ?? "";
  if (!orderId) {
    return NextResponse.json(
      { errors: ["orderId saknas."] } satisfies CreateOrderErrorBody,
      { status: 400 },
    );
  }

  try {
    const result = await checkoutService.pollSwish(orderId);
    if (!result.ok) {
      return NextResponse.json(
        { errors: result.errors } satisfies CreateOrderErrorBody,
        { status: 404 },
      );
    }
    return NextResponse.json({
      orderId: result.orderId,
      status: result.status,
      emailSent: result.emailSent,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kunde inte läsa Swish-status.";
    return NextResponse.json({ errors: [message] } satisfies CreateOrderErrorBody, { status: 502 });
  }
}
