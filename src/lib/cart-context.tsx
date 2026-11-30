"use client";

/**
 * Enkel client-side varukorg + kassa (ingen inloggning – gästbeställning).
 * Inloggning kan läggas till senare och kopplas till beställningar.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ProductDto } from "@/lib/api-contract/types";
import { findVariant, variantPriceCents } from "@/lib/product-variant";

export interface CartItem {
  product: ProductDto;
  quantity: number;
  variantId: string | null;
}

export interface LastOrder {
  items: CartItem[];
  totalCents: number;
  orderId: string;
}

function lineKey(productId: string, variantId: string | null) {
  return `${productId}:${variantId ?? ""}`;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (product: ProductDto, quantity?: number, variantId?: string | null) => void;
  removeItem: (productId: string, variantId?: string | null) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string | null) => void;
  totalCents: number;
  itemCount: number;
  cartReady: boolean;
  /** Sparar varukorgen innan en helsidesnavigering (PayPal). */
  persistCart: () => void;
  /** Sparar nuvarande varukorg som lastOrder och tömmer varukorgen. Anropa efter att betalningen är klar. */
  submitOrder: (orderId: string) => void;
  /** Senast genomförda beställning (visas på tacksidan). Rensas efter visning. */
  lastOrder: LastOrder | null;
  clearLastOrder: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "nm-cart";
const LAST_ORDER_KEY = "nm-last-order";

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item?.product?.id && item.quantity > 0);
  } catch {
    return [];
  }
}

function writeStoredCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    if (items.length === 0) {
      window.sessionStorage.removeItem(CART_KEY);
      return;
    }
    window.sessionStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    /* sessionStorage kan vara avstängt */
  }
}

function readStoredLastOrder(): LastOrder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(LAST_ORDER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LastOrder;
    if (!parsed?.orderId || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredLastOrder(order: LastOrder | null) {
  if (typeof window === "undefined") return;
  try {
    if (!order) {
      window.sessionStorage.removeItem(LAST_ORDER_KEY);
      return;
    }
    window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  } catch {
    /* sessionStorage kan vara avstängt */
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [lastOrder, setLastOrder] = useState<LastOrder | null>(null);
  const [cartReady, setCartReady] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setLastOrder((current) => current ?? readStoredLastOrder());
    setCartReady(true);
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    writeStoredCart(items);
  }, [items, cartReady]);

  const addItem = useCallback(
    (product: ProductDto, quantity = 1, variantId: string | null = null) => {
      setItems((prev) => {
        const key = lineKey(product.id, variantId);
        const existing = prev.find((i) => lineKey(i.product.id, i.variantId) === key);
        if (existing) {
          return prev.map((i) =>
            lineKey(i.product.id, i.variantId) === key
              ? { ...i, quantity: i.quantity + quantity }
              : i,
          );
        }
        return [...prev, { product, quantity, variantId }];
      });
    },
    [],
  );

  const removeItem = useCallback((productId: string, variantId: string | null = null) => {
    const key = lineKey(productId, variantId);
    setItems((prev) => prev.filter((i) => lineKey(i.product.id, i.variantId) !== key));
  }, []);

  const updateQuantity = useCallback(
    (productId: string, quantity: number, variantId: string | null = null) => {
      if (quantity <= 0) {
        removeItem(productId, variantId);
        return;
      }
      const key = lineKey(productId, variantId);
      setItems((prev) =>
        prev.map((i) =>
          lineKey(i.product.id, i.variantId) === key ? { ...i, quantity } : i,
        ),
      );
    },
    [removeItem],
  );

  const totalCents = useMemo(
    () =>
      items.reduce((sum, i) => {
        const variant = findVariant(i.product.variants, i.variantId);
        return sum + variantPriceCents(i.product, variant) * i.quantity;
      }, 0),
    [items],
  );
  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );

  const persistCart = useCallback(() => {
    writeStoredCart(items);
  }, [items]);

  const submitOrder = useCallback(
    (orderId: string) => {
      const source = items.length > 0 ? items : readStoredCart();
      const total = source.reduce((sum, item) => {
        const variant = findVariant(item.product.variants, item.variantId);
        return sum + variantPriceCents(item.product, variant) * item.quantity;
      }, 0);
      const next: LastOrder = { items: [...source], totalCents: total, orderId };
      writeStoredLastOrder(next);
      writeStoredCart([]);
      setLastOrder(next);
      setItems([]);
    },
    [items],
  );

  const clearLastOrder = useCallback(() => {
    writeStoredLastOrder(null);
    setLastOrder(null);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      addItem,
      removeItem,
      updateQuantity,
      totalCents,
      itemCount,
      cartReady,
      submitOrder,
      persistCart,
      lastOrder,
      clearLastOrder,
    }),
    [items, addItem, removeItem, updateQuantity, totalCents, itemCount, cartReady, submitOrder, persistCart, lastOrder, clearLastOrder],
  );

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart måste användas inom CartProvider");
  return ctx;
}
