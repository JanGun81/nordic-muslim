import type { CreatedOrderRecord, IOrderRepository, OrderRecord } from "@/lib/core/repositories/order.repository";
import type { CreateOrderInput } from "@/lib/core/types/order";
import { paymentTestMode, paypalConfigured, swishConfigured } from "@/lib/core/payments/config";
import { capturePayPalOrder, createPayPalOrder } from "@/lib/core/payments/paypal";
import { createSwishPayment, getSwishPaymentStatus, type SwishPaymentStatus } from "@/lib/core/payments/swish";
import { toSwishPayerAlias } from "@/lib/core/payments/swish-phone";
import { buildOrderConfirmation } from "@/lib/core/mail/order-confirmation";
import type { IMailer, MailDelivery } from "@/lib/core/mail/mailer";
import type { OrderService } from "./order.service";

export interface PayPalPaymentStart {
  method: "PAYPAL";
  approvalUrl: string;
  test?: boolean;
}

export interface SwishPaymentStart {
  method: "SWISH";
  deeplink: string | null;
  qrDataUrl: string | null;
  test?: boolean;
}

export type EmailNotice = MailDelivery | "skipped";

export type PlaceOrderResult =
  | {
      ok: true;
      order: CreatedOrderRecord;
      payment: PayPalPaymentStart | SwishPaymentStart;
      emailSent: EmailNotice;
    }
  | { ok: false; errors: string[] };

export interface PaymentGateway {
  createPayPalOrder(args: { orderId: string; totalCents: number }): Promise<{
    paypalOrderId: string;
    approvalUrl: string;
  }>;
  capturePayPalOrder(paypalOrderId: string): Promise<"COMPLETED" | "FAILED">;
  createSwishPayment(args: {
    orderId: string;
    totalCents: number;
    payerAlias: string;
  }): Promise<{ instructionId: string; token: string | null }>;
  getSwishStatus(instructionId: string): Promise<SwishPaymentStatus>;
}

export class LivePaymentGateway implements PaymentGateway {
  createPayPalOrder(args: { orderId: string; totalCents: number }) {
    return createPayPalOrder(args);
  }
  capturePayPalOrder(paypalOrderId: string) {
    return capturePayPalOrder(paypalOrderId);
  }
  createSwishPayment(args: { orderId: string; totalCents: number; payerAlias: string }) {
    return createSwishPayment(args);
  }
  getSwishStatus(instructionId: string) {
    return getSwishPaymentStatus(instructionId);
  }
}

async function qrDataUrlFor(deeplink: string): Promise<string | null> {
  try {
    const QRCode = await import("qrcode");
    return await QRCode.toDataURL(deeplink, { margin: 1, width: 280 });
  } catch {
    return null;
  }
}

export class CheckoutService {
  constructor(
    private readonly orderService: OrderService,
    private readonly orders: IOrderRepository,
    private readonly gateway: PaymentGateway,
    private readonly mailer: IMailer | null = null,
  ) {}

  availableMethods(): { paypal: boolean; swish: boolean; test: boolean } {
    const test = paymentTestMode();
    return {
      paypal: test || paypalConfigured(),
      swish: test || swishConfigured(),
      test,
    };
  }

  async placeOrder(input: CreateOrderInput): Promise<PlaceOrderResult> {
    if (input.paymentMethod === "SWISH" && !toSwishPayerAlias(input.customerPhone)) {
      return { ok: false, errors: ["Swish kräver ett svenskt mobilnummer."] };
    }

    const created = await this.orderService.createOrder(input);
    if (!created.ok) return created;

    if (paymentTestMode()) {
      await this.orders.setPaymentRef(
        created.order.id,
        `test-${input.paymentMethod.toLowerCase()}-${created.order.id}`,
      );
      const emailSent = await this.markPaid(created.order.id);
      const order = { ...created.order, status: "PAID" };
      if (input.paymentMethod === "PAYPAL") {
        return {
          ok: true,
          order,
          emailSent,
          payment: { method: "PAYPAL", approvalUrl: "/kassa/tack", test: true },
        };
      }
      return {
        ok: true,
        order,
        emailSent,
        payment: { method: "SWISH", deeplink: null, qrDataUrl: null, test: true },
      };
    }

    try {
      if (input.paymentMethod === "PAYPAL") {
        const started = await this.gateway.createPayPalOrder({
          orderId: created.order.id,
          totalCents: created.order.totalCents,
        });
        await this.orders.setPaymentRef(created.order.id, started.paypalOrderId);
        return {
          ok: true,
          order: created.order,
          emailSent: "skipped",
          payment: { method: "PAYPAL", approvalUrl: started.approvalUrl },
        };
      }

      const payerAlias = toSwishPayerAlias(input.customerPhone);
      if (!payerAlias) {
        throw new Error("Swish kräver ett svenskt mobilnummer.");
      }
      const started = await this.gateway.createSwishPayment({
        orderId: created.order.id,
        totalCents: created.order.totalCents,
        payerAlias,
      });
      await this.orders.setPaymentRef(created.order.id, started.instructionId);
      const deeplink = started.token
        ? `swish://paymentrequest?token=${encodeURIComponent(started.token)}`
        : null;
      return {
        ok: true,
        order: created.order,
        payment: {
          method: "SWISH",
          deeplink,
          qrDataUrl: deeplink ? await qrDataUrlFor(deeplink) : null,
        },
        emailSent: "skipped",
      };
    } catch (error) {
      await this.orders.setStatus(created.order.id, "CANCELLED");
      const message = error instanceof Error ? error.message : "Betalningen kunde inte startas.";
      return { ok: false, errors: [message] };
    }
  }

  async capturePayPal(paypalOrderId: string): Promise<
    | { ok: true; orderId: string; status: "PAID"; emailSent: EmailNotice }
    | { ok: false; errors: string[] }
  > {
    const order = await this.orders.findByPaymentRef(paypalOrderId);
    if (!order) return { ok: false, errors: ["Ordern hittades inte."] };
    if (order.status === "PAID") {
      return { ok: true, orderId: order.id, status: "PAID", emailSent: "skipped" };
    }
    const status = await this.gateway.capturePayPalOrder(paypalOrderId);
    if (status !== "COMPLETED") {
      return { ok: false, errors: ["PayPal slutförde inte betalningen."] };
    }
    const emailSent = await this.markPaid(order.id);
    return { ok: true, orderId: order.id, status: "PAID", emailSent };
  }

  async pollSwish(orderId: string): Promise<
    | { ok: true; orderId: string; status: string; emailSent: EmailNotice }
    | { ok: false; errors: string[] }
  > {
    const order = await this.orders.findById(orderId);
    if (!order) return { ok: false, errors: ["Ordern hittades inte."] };
    if (order.paymentMethod !== "SWISH") {
      return { ok: false, errors: ["Ordern är inte en Swish-betalning."] };
    }
    if (order.status !== "PENDING" || !order.paymentRef) {
      return { ok: true, orderId: order.id, status: order.status, emailSent: "skipped" };
    }
    const emailSent = await this.applySwishStatus(order);
    const updated = await this.orders.findById(orderId);
    return { ok: true, orderId: order.id, status: updated?.status ?? order.status, emailSent };
  }

  async confirmSwish(instructionId: string): Promise<void> {
    const order = await this.orders.findByPaymentRef(instructionId);
    if (!order || order.status !== "PENDING") return;
    await this.applySwishStatus(order);
  }

  private async applySwishStatus(order: OrderRecord): Promise<EmailNotice> {
    if (!order.paymentRef) return "skipped";
    const status = await this.gateway.getSwishStatus(order.paymentRef);
    if (status === "PAID") return this.markPaid(order.id);
    if (status === "DECLINED" || status === "CANCELLED" || status === "ERROR") {
      await this.orders.setStatus(order.id, "CANCELLED");
    }
    return "skipped";
  }

  private async markPaid(orderId: string): Promise<EmailNotice> {
    await this.orders.setStatus(orderId, "PAID");
    return this.sendConfirmation(orderId);
  }

  private async sendConfirmation(orderId: string): Promise<EmailNotice> {
    if (!this.mailer) return "skipped";
    const details = await this.orders.findConfirmation(orderId);
    if (!details) return "skipped";
    try {
      return await this.mailer.send(buildOrderConfirmation(details));
    } catch (error) {
      console.error("Orderbekräftelse kunde inte skickas.", error);
      return "skipped";
    }
  }
}
