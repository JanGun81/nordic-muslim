import { appBaseUrl, paypalApiBase, paypalConfigured } from "./config";
import { centsToDecimal } from "./money";

export interface PayPalCreateBody {
  intent: "CAPTURE";
  purchase_units: Array<{
    reference_id: string;
    custom_id: string;
    description: string;
    amount: { currency_code: "SEK"; value: string };
  }>;
  application_context: {
    brand_name: string;
    locale: string;
    user_action: "PAY_NOW";
    shipping_preference: "NO_SHIPPING";
    return_url: string;
    cancel_url: string;
  };
}

export function buildPayPalCreateBody(args: { orderId: string; totalCents: number }): PayPalCreateBody {
  const app = appBaseUrl();
  return {
    intent: "CAPTURE",
    purchase_units: [
      {
        reference_id: args.orderId,
        custom_id: args.orderId,
        description: "Nordic Muslim",
        amount: { currency_code: "SEK", value: centsToDecimal(args.totalCents) },
      },
    ],
    application_context: {
      brand_name: "Nordic Muslim",
      locale: "sv-SE",
      user_action: "PAY_NOW",
      shipping_preference: "NO_SHIPPING",
      return_url: `${app}/kassa/paypal/return`,
      cancel_url: `${app}/kassa/paypal/avbruten`,
    },
  };
}

interface PayPalLink {
  rel?: string;
  href?: string;
}

async function paypalAccessToken(fetchImpl: typeof fetch): Promise<string> {
  if (!paypalConfigured()) {
    throw new Error("PayPal är inte konfigurerat. Lägg in PAYPAL_CLIENT_ID och PAYPAL_CLIENT_SECRET.");
  }
  const id = process.env.PAYPAL_CLIENT_ID!.trim();
  const secret = process.env.PAYPAL_CLIENT_SECRET!.trim();
  const response = await fetchImpl(`${paypalApiBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!response.ok) {
    throw new Error("PayPal nekade inloggningen. Kontrollera klient-id och hemlighet.");
  }
  const json = (await response.json()) as { access_token?: string };
  if (!json.access_token) {
    throw new Error("PayPal svarade utan åtkomsttoken.");
  }
  return json.access_token;
}

export async function createPayPalOrder(
  args: { orderId: string; totalCents: number },
  fetchImpl: typeof fetch = fetch,
): Promise<{ paypalOrderId: string; approvalUrl: string }> {
  const token = await paypalAccessToken(fetchImpl);
  const response = await fetchImpl(`${paypalApiBase()}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(buildPayPalCreateBody(args)),
  });
  const json = (await response.json().catch(() => null)) as {
    id?: string;
    links?: PayPalLink[];
    message?: string;
  } | null;
  if (!response.ok || !json?.id) {
    throw new Error(json?.message || "PayPal kunde inte starta betalningen.");
  }
  const approval = json.links?.find((link) => link.rel === "approve" && link.href);
  if (!approval?.href) {
    throw new Error("PayPal gav ingen betallänk.");
  }
  return { paypalOrderId: json.id, approvalUrl: approval.href };
}

export async function capturePayPalOrder(
  paypalOrderId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<"COMPLETED" | "FAILED"> {
  const token = await paypalAccessToken(fetchImpl);
  const response = await fetchImpl(
    `${paypalApiBase()}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );
  const json = (await response.json().catch(() => null)) as {
    status?: string;
    details?: Array<{ issue?: string }>;
    message?: string;
  } | null;
  const alreadyCaptured = json?.details?.some((detail) => detail.issue === "ORDER_ALREADY_CAPTURED");
  if (alreadyCaptured || json?.status === "COMPLETED") return "COMPLETED";
  if (!response.ok) {
    throw new Error(json?.message || "PayPal kunde inte slutföra betalningen.");
  }
  return "FAILED";
}
