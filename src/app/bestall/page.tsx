/**
 * Steg-för-steg beställning (wizard).
 */

import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartSummary } from "@/components/CartSummary";
import { OrderWizard } from "@/components/OrderWizard";

export default function BestallPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        variant="page"
        pageTitle="Steg-för-steg beställning"
        back={{ href: "/", label: "Tillbaka" }}
      />

      <main className="container mx-auto flex-1 px-4 py-6 md:py-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-warm-100" />}>
              <OrderWizard />
            </Suspense>
          </div>
          <aside className="h-fit shrink-0 lg:sticky lg:top-20 lg:w-80">
            <CartSummary />
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
