export interface OrderItemInput {
  productId: string;
  productVariantId?: string | null;
  quantity: number;
  unitPriceCents: number;
}

export type PaymentMethodName = "PAYPAL" | "SWISH";

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  customerPhone: string | null;
  paymentMethod: PaymentMethodName;
  items: OrderItemInput[];
}
