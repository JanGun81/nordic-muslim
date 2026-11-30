/**
 * Prisma-implementation av IOrderRepository.
 */

import { prisma } from "@/lib/db";
import type {
  CreatedOrderRecord,
  IOrderRepository,
  OrderConfirmation,
  OrderCreatePayload,
  OrderRecord,
} from "./order.repository";

export class PrismaOrderRepository implements IOrderRepository {
  async create(payload: OrderCreatePayload): Promise<CreatedOrderRecord> {
    const row = await prisma.order.create({
      data: {
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        customerAddress: payload.customerAddress,
        customerPhone: payload.customerPhone,
        totalCents: payload.totalCents,
        paymentMethod: payload.paymentMethod,
        items: {
          create: payload.items.map((line) => ({
            productId: line.productId,
            productVariantId: line.productVariantId,
            quantity: line.quantity,
            unitPriceCents: line.unitPriceCents,
          })),
        },
      },
    });

    return {
      id: row.id,
      totalCents: row.totalCents,
      status: row.status,
      createdAt: row.createdAt,
    };
  }

  async findById(id: string): Promise<OrderRecord | null> {
    const row = await prisma.order.findUnique({ where: { id } });
    return row ? toOrderRecord(row) : null;
  }

  async findByPaymentRef(paymentRef: string): Promise<OrderRecord | null> {
    const row = await prisma.order.findUnique({ where: { paymentRef } });
    return row ? toOrderRecord(row) : null;
  }

  async findConfirmation(id: string): Promise<OrderConfirmation | null> {
    const row = await prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: { select: { name: true } } } } },
    });
    if (!row) return null;
    return {
      id: row.id,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
      customerAddress: row.customerAddress,
      customerPhone: row.customerPhone,
      totalCents: row.totalCents,
      paymentMethod: row.paymentMethod,
      paymentRef: row.paymentRef,
      items: row.items.map((item) => ({
        name: item.product.name,
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
      })),
    };
  }

  async setPaymentRef(id: string, paymentRef: string): Promise<void> {
    await prisma.order.update({ where: { id }, data: { paymentRef } });
  }

  async setStatus(id: string, status: "PAID" | "CANCELLED"): Promise<void> {
    if (status === "CANCELLED") {
      await prisma.order.updateMany({
        where: { id, status: "PENDING" },
        data: { status: "CANCELLED" },
      });
      return;
    }
    await prisma.order.updateMany({
      where: { id, status: { not: "PAID" } },
      data: { status: "PAID" },
    });
  }
}

function toOrderRecord(row: {
  id: string;
  totalCents: number;
  status: string;
  paymentMethod: string | null;
  paymentRef: string | null;
  createdAt: Date;
}): OrderRecord {
  return {
    id: row.id,
    totalCents: row.totalCents,
    status: row.status,
    paymentMethod: row.paymentMethod,
    paymentRef: row.paymentRef,
    createdAt: row.createdAt,
  };
}
