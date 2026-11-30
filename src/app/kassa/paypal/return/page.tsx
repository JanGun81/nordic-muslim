"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { useCart } from "@/lib/cart-context";
import { thankYouPath } from "@/lib/checkout-order";

function PayPalReturnInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { submitOrder } = useCart();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = params.get("token")?.trim();
    if (!token) {
      setError("PayPal skickade tillbaka utan betalnings-id.");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/payments/paypal/capture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paypalOrderId: token }),
        });
        const body = (await response.json()) as {
          orderId?: string;
          status?: string;
          emailSent?: "delivered" | "outbox" | "skipped";
          errors?: string[];
        };
        if (cancelled) return;
        if (!response.ok || body.status !== "PAID" || !body.orderId) {
          setError(body.errors?.[0] ?? "PayPal kunde inte slutföra betalningen.");
          return;
        }
        submitOrder(body.orderId);
        router.replace(thankYouPath(body.emailSent, body.orderId));
      } catch {
        if (!cancelled) setError("Kunde inte bekräfta betalningen. Försök igen.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params, router, submitOrder]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader variant="page" pageTitle="Betalning" back={{ href: "/kassa", label: "Tillbaka" }} />
      <main className="flex-1 container mx-auto px-4 py-8">
        <p className="text-gray-700">{error ?? "Bekräftar PayPal-betalningen …"}</p>
      </main>
      <SiteFooter />
    </div>
  );
}

export default function PayPalReturnPage() {
  return (
    <Suspense fallback={<p className="p-8 text-gray-700">Bekräftar PayPal-betalningen …</p>}>
      <PayPalReturnInner />
    </Suspense>
  );
}
