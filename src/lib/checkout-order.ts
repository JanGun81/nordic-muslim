/**
 * Klienthjälp för kassan: mappar varukorg → POST /api/orders och tolkar svaret.
 * Anropar bara API-kontraktet – ingen Prisma här.
 */

import type { CreateOrderInput, PaymentMethodName } from "@/lib/core/types/order";
import type {
  CreatedOrderDto,
  CreateOrderErrorBody,
  CreateOrderResponse,
  PayPalPaymentDto,
  ProductDto,
  SwishPaymentDto,
} from "@/lib/api-contract/types";
import { findVariant, variantPriceCents } from "@/lib/product-variant";

export interface CheckoutCartItem {
  product: ProductDto;
  quantity: number;
  variantId?: string | null;
}

export type PostCreateOrderResult =
  | {
      ok: true;
      order: CreatedOrderDto;
      payment: PayPalPaymentDto | SwishPaymentDto | null;
      emailSent: "delivered" | "outbox" | "skipped";
    }
  | { ok: false; errors: string[] };

export function thankYouPath(
  emailSent?: "delivered" | "outbox" | "skipped",
  orderId?: string,
): string {
  const params = new URLSearchParams();
  if (emailSent === "delivered") params.set("mail", "skickad");
  if (emailSent === "outbox") params.set("mail", "test");
  if (orderId) params.set("order", orderId);
  const query = params.toString();
  return query ? `/kassa/tack?${query}` : "/kassa/tack";
}

const FALLBACK_ERROR = "Kunde inte slutföra beställningen. Försök igen.";
const NETWORK_ERROR = "Kunde inte skicka beställningen. Kontrollera nätverket och försök igen.";

export function buildCreateOrderInput(params: {
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  customerPhone: string;
  paymentMethod: PaymentMethodName;
  items: CheckoutCartItem[];
}): CreateOrderInput {
  const phone = params.customerPhone.trim();
  return {
    customerName: params.customerName.trim(),
    customerEmail: params.customerEmail.trim(),
    customerAddress: params.customerAddress.trim(),
    customerPhone: phone.length > 0 ? phone : null,
    paymentMethod: params.paymentMethod,
    items: params.items.map(({ product, quantity, variantId }) => {
      const variant = findVariant(product.variants, variantId);
      return {
        productId: product.id,
        productVariantId: variant?.id ?? null,
        quantity,
        unitPriceCents: variantPriceCents(product, variant),
      };
    }),
  };
}

export function parseCreateOrderResponse(status: number, body: unknown): PostCreateOrderResult {
  if (status === 201) {
    const order = (body as Partial<CreateOrderResponse> | null)?.order;
    if (order && typeof order.id === "string" && typeof order.totalCents === "number") {
      const payment = (body as Partial<CreateOrderResponse> | null)?.payment ?? null;
      const emailSent = (body as { emailSent?: unknown }).emailSent;
      return {
        ok: true,
        order: order as CreatedOrderDto,
        payment,
        emailSent:
          emailSent === "delivered" || emailSent === "outbox" || emailSent === "skipped"
            ? emailSent
            : "skipped",
      };
    }
  }

  const errors = (body as Partial<CreateOrderErrorBody> | null)?.errors;
  if (Array.isArray(errors) && errors.length > 0 && errors.every((e) => typeof e === "string")) {
    return { ok: false, errors };
  }

  return { ok: false, errors: [FALLBACK_ERROR] };
}

export async function postCreateOrder(
  input: CreateOrderInput,
  fetchImpl: typeof fetch = fetch,
): Promise<PostCreateOrderResult> {
  try {
    const response = await fetchImpl("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    return parseCreateOrderResponse(response.status, body);
  } catch {
    return { ok: false, errors: [NETWORK_ERROR] };
  }
}
