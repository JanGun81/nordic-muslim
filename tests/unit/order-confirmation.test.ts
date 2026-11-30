import { describe, expect, it } from "vitest";
import { buildOrderConfirmation } from "@/lib/core/mail/order-confirmation";

describe("buildOrderConfirmation", () => {
  it("skriver ordernummer, rader och total till kundens e-post", () => {
    const mail = buildOrderConfirmation({
      id: "ord-1",
      customerName: "Amina Noor",
      customerEmail: "amina@example.com",
      customerAddress: "Exempelvägen 10, 12345 Uppsala",
      customerPhone: "0701234567",
      totalCents: 120000,
      paymentMethod: "PAYPAL",
      paymentRef: "test-paypal-ord-1",
      items: [{ name: "Abaya", quantity: 2, unitPriceCents: 60000 }],
    });

    expect(mail.to).toBe("amina@example.com");
    expect(mail.subject).toContain("ord-1");
    expect(mail.text).toContain("Abaya × 2");
    expect(mail.text).toContain("PayPal (test)");
    expect(mail.text).toContain("Exempelvägen 10");
    expect(mail.text).toMatch(/1[\s\u00a0]?200,00/);
  });
});
