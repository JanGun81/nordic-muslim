import { AdminCategoryManager } from "@/components/admin/AdminCategoryManager";

export default function AdminCategoriesPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-[#3f3530]">Kategorier</h1>
      <p className="mt-2 text-sm text-[#5c5346]">
        Lägg till, byt namn eller ta bort kategorier. En kategori med produkter kan inte tas bort.
      </p>
      <div className="mt-6">
        <AdminCategoryManager />
      </div>
    </div>
  );
}
