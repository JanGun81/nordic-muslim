/**
 * Kassa – gästbeställning (ingen inloggning).
 * Formulär: namn, e-post, adress. Slutför → tacksida.
 */

"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { CartSummary } from "@/components/CartSummary";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { buildCreateOrderInput, postCreateOrder, thankYouPath } from "@/lib/checkout-order";
import { findVariant, variantPriceCents } from "@/lib/product-variant";
import { toSwishPayerAlias } from "@/lib/core/payments/swish-phone";
import { useEffect, useState } from "react";

function formatPrice(cents: number) {
  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
  }).format(cents / 100);
}

type SwishWait = {
  orderId: string;
  deeplink: string | null;
  qrDataUrl: string | null;
};

function isLocalThankYou(approvalUrl: string) {
  try {
    const url = new URL(approvalUrl, window.location.origin);
    return url.origin === window.location.origin && url.pathname.startsWith("/kassa/tack");
  } catch {
    return false;
  }
}

export default function KassaPage() {
  const router = useRouter();
  const { items, itemCount, totalCents, submitOrder, persistCart, cartReady } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [methods, setMethods] = useState<{ paypal: boolean; swish: boolean; test: boolean } | null>(
    null,
  );
  const [swishWait, setSwishWait] = useState<SwishWait | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/payments/methods")
      .then((res) => res.json())
      .then((body: { paypal?: boolean; swish?: boolean; test?: boolean }) => {
        if (!cancelled) {
          setMethods({
            paypal: Boolean(body.paypal),
            swish: Boolean(body.swish),
            test: Boolean(body.test),
          });
        }
      })
      .catch(() => {
        if (!cancelled) setMethods({ paypal: false, swish: false, test: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!swishWait) return;
    let stopped = false;
    const tick = async () => {
      try {
        const res = await fetch(
          `/api/payments/swish/status?orderId=${encodeURIComponent(swishWait.orderId)}`,
        );
        const body = (await res.json()) as { status?: string; emailSent?: "delivered" | "outbox" | "skipped" };
        if (stopped) return;
        if (body.status === "PAID") {
          stopped = true;
          submitOrder(swishWait.orderId);
          router.push(thankYouPath(body.emailSent));
        } else if (body.status === "CANCELLED") {
          stopped = true;
          setSwishWait(null);
          setSubmitting(false);
          setErrors(["Swish-betalningen avbröts eller nekades."]);
        }
      } catch {
        /* nästa försök */
      }
    };
    const timer = window.setInterval(tick, 2000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [router, submitOrder, swishWait]);

  const pay = async (method: "PAYPAL" | "SWISH") => {
    if (itemCount === 0 || submitting) return;
    const form = document.getElementById("checkout-form");
    if (form instanceof HTMLFormElement && !form.reportValidity()) return;
    if (method === "SWISH" && !toSwishPayerAlias(phone)) {
      setErrors(["Swish kräver ett svenskt mobilnummer, till exempel 0701234567."]);
      return;
    }
    setSubmitting(true);
    setErrors([]);

    const result = await postCreateOrder(
      buildCreateOrderInput({
        customerName: name,
        customerEmail: email,
        customerAddress: address,
        customerPhone: phone,
        paymentMethod: method,
        items,
      }),
    );

    if (!result.ok) {
      setErrors(result.errors);
      setSubmitting(false);
      return;
    }

    if (result.payment?.test) {
      submitOrder(result.order.id);
      router.push(thankYouPath(result.emailSent));
      return;
    }

    if (result.payment?.method === "PAYPAL" && result.payment.approvalUrl) {
      if (isLocalThankYou(result.payment.approvalUrl)) {
        submitOrder(result.order.id);
        router.push(thankYouPath(result.emailSent));
        return;
      }
      persistCart();
      window.location.assign(result.payment.approvalUrl);
      return;
    }

    if (result.payment?.method === "SWISH") {
      setSwishWait({
        orderId: result.order.id,
        deeplink: result.payment.deeplink,
        qrDataUrl: result.payment.qrDataUrl,
      });
      return;
    }

    setErrors(["Betalningen kunde inte startas."]);
    setSubmitting(false);
  };

  if (!cartReady) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader
          variant="page"
          pageTitle="Kassa"
          back={{ href: "/produkter", label: "Tillbaka" }}
        />
        <main className="flex-1 container mx-auto px-4 py-8">
          <p className="text-gray-600">Laddar varukorg …</p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (itemCount === 0 && items.length === 0 && !submitting && !swishWait) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader
          variant="page"
          pageTitle="Kassa"
          back={{ href: "/produkter", label: "Tillbaka" }}
        />
        <main className="flex-1 container mx-auto px-4 py-8">
          <p className="text-gray-600 mb-4">Din varukorg är tom.</p>
          <Link
            href="/produkter"
            className="nm-btn inline-flex items-center justify-center rounded-lg px-4 py-2 font-medium"
          >
            Se produkter
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        variant="page"
        pageTitle="Kassa"
        back={{ href: "/produkter", label: "Tillbaka" }}
      />

      <main className="flex-1 container mx-auto px-4 py-6 md:py-8">
        <div className="max-w-2xl mx-auto">
          <p className="text-gray-600 mb-6">
            Fyll i dina uppgifter. Ingen inloggning krävs – du beställer som gäst.
          </p>

          <form
            id="checkout-form"
            onSubmit={(event) => event.preventDefault()}
            className="space-y-6"
          >
            <div className="rounded-xl bg-white border border-warm-200 shadow-soft p-4 space-y-4">
              <h2 className="font-semibold text-gray-800">Kontaktuppgifter</h2>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Namn *
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-warm-200 px-3 py-2 text-gray-800 focus:border-accent focus:ring-1 focus:ring-accent"
                  placeholder="För- och efternamn"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  E-post *
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-warm-200 px-3 py-2 text-gray-800 focus:border-accent focus:ring-1 focus:ring-accent"
                  placeholder="namn@example.com"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Telefon / mobilnummer (krävs för Swish)
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-warm-200 px-3 py-2 text-gray-800 focus:border-accent focus:ring-1 focus:ring-accent"
                  placeholder="07X XXX XX XX"
                />
              </div>
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                  Leveransadress *
                </label>
                <textarea
                  id="address"
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-lg border border-warm-200 px-3 py-2 text-gray-800 focus:border-accent focus:ring-1 focus:ring-accent"
                  placeholder="Gatuadress, postnummer och ort"
                />
              </div>
            </div>

            <div className="rounded-xl bg-warm-50 border border-warm-200 p-4">
              <h3 className="font-semibold text-gray-800 mb-2">Din beställning</h3>
              <ul className="space-y-1 text-sm text-gray-700">
                {items.map(({ product, quantity, variantId }) => {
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
                Totalt: {formatPrice(totalCents)}
              </p>
            </div>

            {errors.length > 0 && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
              >
                <ul className="list-disc pl-4 space-y-1">
                  {errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            )}

            {swishWait ? (
              <div className="rounded-xl bg-white border border-warm-200 shadow-soft p-4 space-y-3 text-center">
                <h2 className="font-semibold text-gray-800">Öppna Swish och godkänn</h2>
                <p className="text-sm text-gray-600">
                  Betalningen ligger i Swish-appen. Sidan går vidare när den är betald.
                </p>
                {swishWait.qrDataUrl && (
                  <img
                    src={swishWait.qrDataUrl}
                    alt="QR-kod för Swish"
                    className="mx-auto h-56 w-56"
                  />
                )}
                {swishWait.deeplink && (
                  <a href={swishWait.deeplink} className="nm-btn inline-flex rounded-lg px-4 py-3 font-semibold">
                    Öppna Swish
                  </a>
                )}
              </div>
            ) : (
              <>
                <p className="text-xs text-gray-500">
                  {methods?.test
                    ? "Testläge. Ingen riktig betalning dras. Ordern markeras som betald så du kan prova flödet."
                    : "Välj PayPal eller Swish. Ordern sparas som betald först när betalningen gått igenom."}
                </p>
                {methods && !methods.test && !methods.paypal && (
                  <p className="text-xs text-gray-500">
                    PayPal aktiveras när klient-id och hemlighet finns i miljön.
                  </p>
                )}
                {methods && !methods.test && !methods.swish && (
                  <p className="text-xs text-gray-500">
                    Swish aktiveras när Swish-nummer, certifikat och en publik https-adress finns.
                  </p>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={submitting || !methods?.paypal}
                    onClick={() => pay("PAYPAL")}
                    className="nm-btn w-full rounded-lg py-3 text-base font-semibold disabled:opacity-70 transition-colors"
                  >
                    {submitting ? "Skickar …" : "Betala med PayPal"}
                  </button>
                  <button
                    type="button"
                    disabled={submitting || !methods?.swish}
                    onClick={() => pay("SWISH")}
                    className="w-full rounded-lg border border-warm-300 bg-white py-3 text-base font-semibold text-gray-800 disabled:opacity-70"
                  >
                    Betala med Swish
                  </button>
                </div>
              </>
            )}
          </form>

          <div className="mt-8 lg:hidden">
            <CartSummary />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
