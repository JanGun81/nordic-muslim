/**
 * Admin: skapa produkt.
 */

import { AdminProductForm } from "@/components/AdminProductForm";
import { categoryService } from "@/lib/core/services";

export default async function AdminNewProductPage() {
  const categories = await categoryService.getAllCategories();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Ny produkt</h1>
      <p className="mt-1 text-sm text-ink-muted">Fyll i grunduppgifter. Varianter kan kompletteras senare via API.</p>
      <div className="mt-6">
        {categories.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Inga kategorier i databasen. Kör seed innan du skapar produkter.
          </p>
        ) : (
          <AdminProductForm categories={categories} />
        )}
      </div>
    </div>
  );
}
