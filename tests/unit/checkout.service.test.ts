import { beforeEach, describe, expect, it, vi } from "vitest";
import { CheckoutService, type PaymentGateway } from "@/lib/core/services/checkout.service";
import { OrderService } from "@/lib/core/services/order.service";
import type { IOrderRepository, OrderRecord } from "@/lib/core/repositories/order.repository";
import type { IProductRepository } from "@/lib/core/repositories/product.repository";
import type { ProductWithCategory } from "@/lib/core/types/product";
import type { CreateOrderInput } from "@/lib/core/types/order";

const product: ProductWithCategory = {
  id: "p1",
  name: "Test Dirac",
  slug: "test-dirac",
  description: null,
  priceCents: 29900,
  imageUrl: null,
  categoryId: "cat-1",
  inStock: true,
  stockQuantity: 4,
  occasions: [],
  createdAt: new Date("2025-01-01"),
  updatedAt: new Date("2025-01-01"),
  category: { id: "cat-1", name: "Dirac", slug: "dirac" },
  variants: [],
};

function memoryOrders(): IOrderRepository & { rows: OrderRecord[] } {
  const rows: OrderRecord[] = [];
  return {
    rows,
    create: vi.fn(async (payload) => {
      const row: OrderRecord = {
        id: "order-1",
        totalCents: payload.totalCents,
        status: "PENDING",
        paymentMethod: payload.paymentMethod,
        paymentRef: null,
        createdAt: new Date("2026-01-02T12:00:00.000Z"),
      };
      rows.push(row);
      return row;
    }),
    findById: vi.fn(async (id) => rows.find((row) => row.id === id) ?? null),
    findByPaymentRef: vi.fn(async (paymentRef) => rows.find((row) => row.paymentRef === paymentRef) ?? null),
    setPaymentRef: vi.fn(async (id, paymentRef) => {
      const row = rows.find((item) => item.id === id);
      if (row) row.paymentRef = paymentRef;
    }),
    findConfirmation: vi.fn(async () => null),
    setStatus: vi.fn(async (id, status) => {
      const row = rows.find((item) => item.id === id);
      if (!row) return;
      if (status === "CANCELLED" && row.status !== "PENDING") return;
      if (status === "PAID" && row.status === "PAID") return;
      row.status = status;
    }),
  };
}

const paypalInput: CreateOrderInput = {
  customerName: "Amina Noor",
  customerEmail: "amina@example.com",
  customerAddress: "Exempelvägen 1",
  customerPhone: null,
  paymentMethod: "PAYPAL",
  items: [{ productId: "p1", quantity: 1, unitPriceCents: 29900 }],
};

describe("CheckoutService", () => {
  beforeEach(() => {
    delete process.env.PAYMENT_MODE;
  });

  it("markerar ordern betald direkt i testläge utan att anropa PayPal", async () => {
    process.env.PAYMENT_MODE = "test";
    const orders = memoryOrders();
    const products: IProductRepository = {
      findAll: vi.fn(),
      findById: vi.fn(async () => product),
      findBySlug: vi.fn(),
      findByCategoryId: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    const gateway: PaymentGateway = {
      createPayPalOrder: vi.fn(),
      capturePayPalOrder: vi.fn(),
      createSwishPayment: vi.fn(),
      getSwishStatus: vi.fn(),
    };
    const checkout = new CheckoutService(new OrderService(products, orders), orders, gateway);

    const result = await checkout.placeOrder(paypalInput);
    delete process.env.PAYMENT_MODE;

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.payment).toMatchObject({ method: "PAYPAL", test: true, approvalUrl: "/kassa/tack" });
    expect(orders.rows[0].status).toBe("PAID");
    expect(gateway.createPayPalOrder).not.toHaveBeenCalled();
  });

  it("skickar sammanställning till kundens e-post när ordern blir betald", async () => {
    process.env.PAYMENT_MODE = "test";
    const orders = memoryOrders();
    vi.mocked(orders.findConfirmation).mockResolvedValue({
      id: "order-1",
      customerName: "Amina Noor",
      customerEmail: "amina@example.com",
      customerAddress: "Exempelvägen 1",
      customerPhone: null,
      totalCents: 29900,
      paymentMethod: "PAYPAL",
      paymentRef: "test-paypal-order-1",
      items: [{ name: "Test Dirac", quantity: 1, unitPriceCents: 29900 }],
    });
    const mailer = { send: vi.fn(async () => "outbox" as const) };
    const products: IProductRepository = {
      findAll: vi.fn(),
      findById: vi.fn(async () => product),
      findBySlug: vi.fn(),
      findByCategoryId: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    const gateway: PaymentGateway = {
      createPayPalOrder: vi.fn(),
      capturePayPalOrder: vi.fn(),
      createSwishPayment: vi.fn(),
      getSwishStatus: vi.fn(),
    };
    const checkout = new CheckoutService(new OrderService(products, orders), orders, gateway, mailer);
    const result = await checkout.placeOrder(paypalInput);
    delete process.env.PAYMENT_MODE;

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.emailSent).toBe("outbox");
    expect(mailer.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "amina@example.com",
        subject: expect.stringContaining("order-1"),
      }),
    );
  });

  it("startar PayPal och sparar betalningsreferensen", async () => {
    const orders = memoryOrders();
    const products: IProductRepository = {
      findAll: vi.fn(),
      findById: vi.fn(async () => product),
      findBySlug: vi.fn(),
      findByCategoryId: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    const gateway: PaymentGateway = {
      createPayPalOrder: vi.fn(async () => ({
        paypalOrderId: "PAY-1",
        approvalUrl: "https://www.sandbox.paypal.com/checkoutnow?token=PAY-1",
      })),
      capturePayPalOrder: vi.fn(),
      createSwishPayment: vi.fn(),
      getSwishStatus: vi.fn(),
    };
    const checkout = new CheckoutService(new OrderService(products, orders), orders, gateway);

    const result = await checkout.placeOrder(paypalInput);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.payment).toEqual({
      method: "PAYPAL",
      approvalUrl: "https://www.sandbox.paypal.com/checkoutnow?token=PAY-1",
    });
    expect(orders.rows[0].paymentRef).toBe("PAY-1");
    expect(orders.rows[0].status).toBe("PENDING");
  });

  it("makulerar ordern om PayPal inte kan startas", async () => {
    const orders = memoryOrders();
    const products: IProductRepository = {
      findAll: vi.fn(),
      findById: vi.fn(async () => product),
      findBySlug: vi.fn(),
      findByCategoryId: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    const gateway: PaymentGateway = {
      createPayPalOrder: vi.fn(async () => {
        throw new Error("PayPal är inte konfigurerat. Lägg in PAYPAL_CLIENT_ID och PAYPAL_CLIENT_SECRET.");
      }),
      capturePayPalOrder: vi.fn(),
      createSwishPayment: vi.fn(),
      getSwishStatus: vi.fn(),
    };
    const checkout = new CheckoutService(new OrderService(products, orders), orders, gateway);

    const result = await checkout.placeOrder(paypalInput);

    expect(result.ok).toBe(false);
    expect(orders.rows[0].status).toBe("CANCELLED");
  });

  it("markerar ordern betald först när PayPal säger COMPLETED", async () => {
    const orders = memoryOrders();
    orders.rows.push({
      id: "order-1",
      totalCents: 29900,
      status: "PENDING",
      paymentMethod: "PAYPAL",
      paymentRef: "PAY-1",
      createdAt: new Date(),
    });
    const products: IProductRepository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findBySlug: vi.fn(),
      findByCategoryId: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    const gateway: PaymentGateway = {
      createPayPalOrder: vi.fn(),
      capturePayPalOrder: vi.fn(async () => "COMPLETED" as const),
      createSwishPayment: vi.fn(),
      getSwishStatus: vi.fn(),
    };
    const checkout = new CheckoutService(new OrderService(products, orders), orders, gateway);

    const result = await checkout.capturePayPal("PAY-1");

    expect(result).toEqual({ ok: true, orderId: "order-1", status: "PAID", emailSent: "skipped" });
    expect(orders.rows[0].status).toBe("PAID");
  });

  it("markerar Swish betald bara efter verifierad status", async () => {
    const orders = memoryOrders();
    orders.rows.push({
      id: "order-1",
      totalCents: 29900,
      status: "PENDING",
      paymentMethod: "SWISH",
      paymentRef: "SWISH-1",
      createdAt: new Date(),
    });
    const products: IProductRepository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findBySlug: vi.fn(),
      findByCategoryId: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    const gateway: PaymentGateway = {
      createPayPalOrder: vi.fn(),
      capturePayPalOrder: vi.fn(),
      createSwishPayment: vi.fn(),
      getSwishStatus: vi.fn(async () => "PAID" as const),
    };
    const checkout = new CheckoutService(new OrderService(products, orders), orders, gateway);

    await checkout.confirmSwish("SWISH-1");

    expect(gateway.getSwishStatus).toHaveBeenCalledWith("SWISH-1");
    expect(orders.rows[0].status).toBe("PAID");
  });
});
