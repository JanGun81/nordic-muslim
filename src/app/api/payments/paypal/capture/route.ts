import { NextResponse } from "next/server";
import type { CreateOrderErrorBody } from "@/lib/api-contract/types";
import { checkoutService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { errors: ["Ogiltig JSON."] } satisfies CreateOrderErrorBody,
      { status: 400 },
    );
  }

  const paypalOrderId = (body as { paypalOrderId?: unknown }).paypalOrderId;
  if (typeof paypalOrderId !== "string" || paypalOrderId.trim().length === 0) {
    return NextResponse.json(
      { errors: ["paypalOrderId saknas."] } satisfies CreateOrderErrorBody,
      { status: 400 },
    );
  }

  try {
    const result = await checkoutService.capturePayPal(paypalOrderId.trim());
    if (!result.ok) {
      return NextResponse.json(
        { errors: result.errors } satisfies CreateOrderErrorBody,
        { status: 400 },
      );
    }
    return NextResponse.json({
      orderId: result.orderId,
      status: result.status,
      emailSent: result.emailSent,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "PayPal kunde inte slutföra betalningen.";
    return NextResponse.json({ errors: [message] } satisfies CreateOrderErrorBody, { status: 502 });
  }
}
