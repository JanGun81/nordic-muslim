/**
 * Admin: skapa produkt.
 */

import Link from "next/link";
import { AdminProductForm } from "@/components/AdminProductForm";
import { categoryService, occasionService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const [categories, occasions] = await Promise.all([
    categoryService.getAllCategories(),
    occasionService.getAllOccasions(),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Ny produkt</h1>
      <p className="mt-1 text-sm text-ink-muted">Fyll i grunduppgifter. Varianter kan kompletteras senare via API.</p>
      <div className="mt-6">
        {categories.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Inga kategorier i databasen. Skapa en under{" "}
            <Link href="/admin/kategorier" className="underline">
              Kategorier
            </Link>{" "}
            först.
          </p>
        ) : (
          <AdminProductForm
            categories={categories}
            occasionsCatalog={occasions.map((o) => ({
              id: o.id,
              name: o.name,
              slug: o.slug,
              imageUrl: o.imageUrl,
            }))}
          />
        )}
      </div>
    </div>
  );
}
