import { AdminNewsForm } from "@/components/AdminNewsForm";

export default function AdminNewNewsPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Ny nyhet</h1>
      <p className="mt-1 text-sm text-ink-muted">Visas under Nyheter när den är publicerad.</p>
      <div className="mt-6">
        <AdminNewsForm />
      </div>
    </div>
  );
}
