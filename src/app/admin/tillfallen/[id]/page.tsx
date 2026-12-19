import { notFound } from "next/navigation";
import { AdminOccasionForm } from "@/components/AdminOccasionForm";
import { occasionService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

export default async function AdminEditOccasionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const occasion = await occasionService.getOccasionById(id);
  if (!occasion) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Redigera tillfälle</h1>
      <p className="mt-1 text-sm text-ink-muted">{occasion.name}</p>
      <div className="mt-6">
        <AdminOccasionForm
          occasion={{
            id: occasion.id,
            name: occasion.name,
            sortOrder: occasion.sortOrder,
            imageUrl: occasion.imageUrl,
          }}
        />
      </div>
    </div>
  );
}
