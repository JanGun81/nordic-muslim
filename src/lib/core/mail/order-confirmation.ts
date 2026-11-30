import type { OrderConfirmation } from "@/lib/core/repositories/order.repository";

function sek(cents: number): string {
  return new Intl.NumberFormat("sv-SE", { style: "currency", currency: "SEK" }).format(cents / 100);
}

function paymentLabel(method: string | null, paymentRef: string | null): string {
  const name = method === "SWISH" ? "Swish" : method === "PAYPAL" ? "PayPal" : "Betalning";
  return paymentRef?.startsWith("test-") ? `${name} (test)` : name;
}

export function buildOrderConfirmation(order: OrderConfirmation): {
  to: string;
  subject: string;
  text: string;
} {
  const lines = order.items
    .map((item) => `${item.name} × ${item.quantity} – ${sek(item.unitPriceCents * item.quantity)}`)
    .join("\n");
  const phoneLine = order.customerPhone ? `Telefon: ${order.customerPhone}` : null;
  const body = [
    `Hej ${order.customerName},`,
    "",
    "Tack för din beställning hos Nordic Muslim.",
    "",
    `Ordernummer: ${order.id}`,
    `Betalning: ${paymentLabel(order.paymentMethod, order.paymentRef)}`,
    "",
    lines,
    "",
    `Totalt: ${sek(order.totalCents)}`,
    "",
    "Leveransadress:",
    order.customerAddress,
    phoneLine,
    "",
    "Vi återkommer om leveransen.",
    "",
    "Nordic Muslim",
  ].filter((line): line is string => line !== null);

  return {
    to: order.customerEmail,
    subject: `Orderbekräftelse ${order.id} – Nordic Muslim`,
    text: body.join("\n"),
  };
}
