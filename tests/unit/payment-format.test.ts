import { describe, expect, it } from "vitest";
import { centsToDecimal } from "@/lib/core/payments/money";
import { buildPayPalCreateBody } from "@/lib/core/payments/paypal";
import { buildSwishPaymentBody } from "@/lib/core/payments/swish";
import { toSwishPayerAlias } from "@/lib/core/payments/swish-phone";

describe("betalningsformat", () => {
  it("skriver öre som punkt-decimal", () => {
    expect(centsToDecimal(34900)).toBe("349.00");
    expect(centsToDecimal(5)).toBe("0.05");
  });

  it("normaliserar svenska mobilnummer till Swish", () => {
    expect(toSwishPayerAlias("070-123 45 67")).toBe("46701234567");
    expect(toSwishPayerAlias("+46 70 123 45 67")).toBe("46701234567");
    expect(toSwishPayerAlias("08123456")).toBeNull();
    expect(toSwishPayerAlias(null)).toBeNull();
  });

  it("bygger PayPal-order i SEK med returadress", () => {
    process.env.APP_URL = "https://shop.example";
    const body = buildPayPalCreateBody({ orderId: "ord-1", totalCents: 19900 });
    expect(body.purchase_units[0].amount).toEqual({ currency_code: "SEK", value: "199.00" });
    expect(body.application_context.return_url).toBe("https://shop.example/kassa/paypal/return");
    expect(body.purchase_units[0].custom_id).toBe("ord-1");
  });

  it("bygger Swish-anrop med belopp och mobilnummer", () => {
    const body = buildSwishPaymentBody({
      orderId: "ord-1",
      totalCents: 25050,
      payerAlias: "46701234567",
      payeeAlias: "1236903710",
      callbackUrl: "https://shop.example/api/payments/swish/callback",
      message: "Nordic Muslim",
    });
    expect(body.amount).toBe("250.50");
    expect(body.currency).toBe("SEK");
    expect(body.payerAlias).toBe("46701234567");
    expect(body.callbackUrl).toMatch(/\/api\/payments\/swish\/callback$/);
  });
});
