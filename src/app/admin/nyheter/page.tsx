import { AdminNewsManager } from "@/components/admin/AdminNewsManager";

export default function AdminNewsPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-[#3f3530]">Nyheter</h1>
      <p className="mt-2 text-sm text-[#5c5346]">
        Publicerade nyheter syns på startsidan, nyast först.
      </p>
      <div className="mt-6">
        <AdminNewsManager />
      </div>
    </div>
  );
}
