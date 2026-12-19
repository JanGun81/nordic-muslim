/**
 * Admin: redigera produkt.
 */

import { notFound } from "next/navigation";
import { AdminProductForm } from "@/components/AdminProductForm";
import { categoryService, occasionService, productService } from "@/lib/core/services";
import { toAdminProductDto } from "@/lib/product-dto";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories, occasions] = await Promise.all([
    productService.getProductById(id),
    categoryService.getAllCategories(),
    occasionService.getAllOccasions(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Redigera produkt</h1>
      <p className="mt-1 text-sm text-ink-muted">{product.name}</p>
      <div className="mt-6">
        <AdminProductForm
          categories={categories}
          occasionsCatalog={occasions.map((o) => ({
            id: o.id,
            name: o.name,
            slug: o.slug,
            imageUrl: o.imageUrl,
          }))}
          product={toAdminProductDto(product)}
        />
      </div>
    </div>
  );
}
