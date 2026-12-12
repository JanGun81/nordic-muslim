import { AdminCategoryForm } from "@/components/AdminCategoryForm";

export default function AdminNewCategoryPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Ny kategori</h1>
      <p className="mt-1 text-sm text-ink-muted">Visas i meny och produktfilter.</p>
      <div className="mt-6">
        <AdminCategoryForm />
      </div>
    </div>
  );
}
