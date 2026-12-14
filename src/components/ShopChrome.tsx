"use client";

/**
 * Butikschrome: varukorg + kategorirail. Döljs på /admin så adminytan blir fri från butikslayout.
 */

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { CartProvider } from "@/lib/cart-context";
import { CategoryNavRail } from "@/components/CategoryNavRail";

export function ShopChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <div className="min-h-screen lg:pl-56">
      <CartProvider>{children}</CartProvider>
      <Suspense fallback={null}>
        <CategoryNavRail />
      </Suspense>
    </div>
  );
}
