import { AdminOccasionForm } from "@/components/AdminOccasionForm";

export default function AdminNewOccasionPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Nytt tillfälle</h1>
      <p className="mt-1 text-sm text-ink-muted">Visas i wizarden på /bestall.</p>
      <div className="mt-6">
        <AdminOccasionForm />
      </div>
    </div>
  );
}
