import { AdminProductManager } from "@/components/admin/AdminProductManager";

export default function AdminProductsPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-[#3f3530]">Produkter</h1>
      <p className="mt-2 text-sm text-[#5c5346]">
        Skapa, redigera och ta bort produkter i sortimentet.
      </p>
      <div className="mt-6">
        <AdminProductManager />
      </div>
    </div>
  );
}