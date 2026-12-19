import { notFound } from "next/navigation";
import { AdminCategoryForm } from "@/components/AdminCategoryForm";
import { categoryService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

export default async function AdminEditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await categoryService.getCategoryById(id);
  if (!category) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Redigera kategori</h1>
      <p className="mt-1 text-sm text-ink-muted">{category.name}</p>
      <div className="mt-6">
        <AdminCategoryForm
          category={{
            id: category.id,
            name: category.name,
            description: category.description,
          }}
        />
      </div>
    </div>
  );
}
