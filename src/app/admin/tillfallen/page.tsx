import { AdminOccasionManager } from "@/components/admin/AdminOccasionManager";

export default function AdminOccasionsPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-[#3f3530]">Tillfällen</h1>
      <p className="mt-2 text-sm text-[#5c5346]">
        Det här är stegen i beställningswizarden. Byter du slug följer produkternas koppling med.
      </p>
      <div className="mt-6">
        <AdminOccasionManager />
      </div>
    </div>
  );
}
