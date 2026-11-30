/**
 * Tacksida efter genomförd beställning (gästkassa).
 */

"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { findVariant, variantPriceCents } from "@/lib/product-variant";

function formatPrice(cents: number) {
  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
  }).format(cents / 100);
}

export default function TackPage() {
  return (
    <Suspense fallback={<p className="p-8 text-gray-700">Laddar bekräftelsen …</p>}>
      <TackContent />
    </Suspense>
  );
}

function TackContent() {
  const { lastOrder } = useCart();
  const order = lastOrder;
  const mail = useSearchParams().get("mail");
  const lead =
    mail === "skickad"
      ? "Vi har tagit emot din beställning. En bekräftelse med sammanställningen är skickad till din e-post."
      : mail === "test"
        ? "Vi har tagit emot din beställning. Bekräftelsen är sparad i testläge och skickas till e-posten när mailservern är kopplad."
        : "Vi har tagit emot din beställning. Betalningen är registrerad, och vi återkommer om leveransen.";

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        variant="page"
        pageTitle="Tack för din beställning"
        back={{ href: "/", label: "Tillbaka" }}
      />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-lg mx-auto text-center">
          <p className="text-xl text-gray-800 mb-6">{lead}</p>

          {order && order.items.length > 0 && (
            <div className="rounded-xl bg-warm-50 border border-warm-200 p-4 text-left mb-8">
              <h2 className="font-semibold text-gray-800 mb-2">Beställt</h2>
              <p className="text-sm text-gray-600 mb-2">Ordernummer: {order.orderId}</p>
              <ul className="space-y-1 text-sm text-gray-700">
                {order.items.map(({ product, quantity, variantId }) => {
                  const variant = findVariant(product.variants, variantId);
                  const label = variant?.color
                    ? `${product.name} (${variant.color})`
                    : product.name;
                  return (
                    <li key={`${product.id}:${variantId ?? ""}`}>
                      {label} × {quantity} –{" "}
                      {formatPrice(variantPriceCents(product, variant) * quantity)}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 pt-2 border-t border-warm-200 font-semibold text-gray-800">
                Totalt: {formatPrice(order.totalCents)}
              </p>
            </div>
          )}

          <Link
            href="/"
            className="nm-btn inline-flex items-center justify-center rounded-lg px-6 py-3 font-medium transition-colors"
          >
            Tillbaka till startsidan
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
