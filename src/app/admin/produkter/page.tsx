/**
 * Admin: produktlista (ADM-003).
 */

import Link from "next/link";
import { AdminProductDeleteButton } from "@/components/AdminProductDeleteButton";
import { productService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await productService.getAllProducts();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Produkter</h1>
          <p className="mt-1 text-sm text-ink-muted">Skapa, redigera och ta bort sortiment.</p>
        </div>
        <Link href="/admin/produkter/ny" className="nm-btn rounded px-4 py-2 text-sm">
          Ny produkt
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="mt-8 text-sm text-ink-muted">Inga produkter ännu.</p>
      ) : (
        <ul className="mt-8 divide-y divide-warm-200 border-y border-warm-200">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <Link href={`/admin/produkter/${p.id}`} className="font-medium text-ink hover:underline">
                  {p.name}
                </Link>
                <p className="text-xs text-ink-muted">
                  {p.slug} · {(p.priceCents / 100).toFixed(0)} kr · {p.category.name} · antal{" "}
                  {p.stockQuantity}
                  {!p.inStock ? " · ej i lager" : ""}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Link href={`/admin/produkter/${p.id}`} className="text-sm text-ink underline-offset-2 hover:underline">
                  Redigera
                </Link>
                <AdminProductDeleteButton productId={p.id} productName={p.name} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
