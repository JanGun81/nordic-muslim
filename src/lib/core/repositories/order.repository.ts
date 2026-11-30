/**
 * Repository-gränssnitt för beställningar.
 * Prisma används endast i order.prisma.repository.ts.
 */

export interface OrderCreateLine {
  productId: string;
  productVariantId: string | null;
  quantity: number;
  unitPriceCents: number;
}

export interface OrderCreatePayload {
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  customerPhone: string | null;
  paymentMethod: "PAYPAL" | "SWISH";
  totalCents: number;
  items: OrderCreateLine[];
}

export interface OrderRecord {
  id: string;
  totalCents: number;
  status: string;
  paymentMethod: string | null;
  paymentRef: string | null;
  createdAt: Date;
}

export interface CreatedOrderRecord {
  id: string;
  totalCents: number;
  status: string;
  createdAt: Date;
}

export interface OrderConfirmation {
  id: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  customerPhone: string | null;
  totalCents: number;
  paymentMethod: string | null;
  paymentRef: string | null;
  items: { name: string; quantity: number; unitPriceCents: number }[];
}

export interface IOrderRepository {
  create(payload: OrderCreatePayload): Promise<CreatedOrderRecord>;
  findById(id: string): Promise<OrderRecord | null>;
  findByPaymentRef(paymentRef: string): Promise<OrderRecord | null>;
  findConfirmation(id: string): Promise<OrderConfirmation | null>;
  setPaymentRef(id: string, paymentRef: string): Promise<void>;
  setStatus(id: string, status: "PAID" | "CANCELLED"): Promise<void>;
}
