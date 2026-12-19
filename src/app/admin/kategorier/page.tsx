/**
 * Admin: kategorilista.
 */

import Link from "next/link";
import { AdminCatalogDeleteButton } from "@/components/AdminCatalogDeleteButton";
import { categoryService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await categoryService.getAllCategories();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Kategorier</h1>
          <p className="mt-1 text-sm text-ink-muted">Meny och filter i butiken.</p>
        </div>
        <Link href="/admin/kategorier/ny" className="nm-btn rounded px-4 py-2 text-sm">
          Ny kategori
        </Link>
      </div>

      {categories.length === 0 ? (
        <p className="mt-8 text-sm text-ink-muted">Inga kategorier ännu.</p>
      ) : (
        <ul className="mt-8 divide-y divide-warm-200 border-y border-warm-200">
          {categories.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <Link href={`/admin/kategorier/${c.id}`} className="font-medium text-ink hover:underline">
                  {c.name}
                </Link>
                <p className="text-xs text-ink-muted">{c.slug}</p>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={`/admin/kategorier/${c.id}`}
                  className="text-sm text-ink underline-offset-2 hover:underline"
                >
                  Redigera
                </Link>
                <AdminCatalogDeleteButton
                  id={c.id}
                  name={c.name}
                  kind="kategori"
                  endpoint="/api/admin/categories"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
