/**
 * Admin: tillfällen (wizard).
 */

import Link from "next/link";
import { AdminCatalogDeleteButton } from "@/components/AdminCatalogDeleteButton";
import { occasionService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

export default async function AdminOccasionsPage() {
  const occasions = await occasionService.getAllOccasions();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Tillfällen</h1>
          <p className="mt-1 text-sm text-ink-muted">Steg 1 i beställningswizarden.</p>
        </div>
        <Link href="/admin/tillfallen/ny" className="nm-btn rounded px-4 py-2 text-sm">
          Nytt tillfälle
        </Link>
      </div>

      {occasions.length === 0 ? (
        <p className="mt-8 text-sm text-ink-muted">Inga tillfällen ännu.</p>
      ) : (
        <ul className="mt-8 divide-y divide-warm-200 border-y border-warm-200">
          {occasions.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <Link href={`/admin/tillfallen/${o.id}`} className="font-medium text-ink hover:underline">
                  {o.name}
                </Link>
                <p className="text-xs text-ink-muted">
                  {o.slug} · ordning {o.sortOrder}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={`/admin/tillfallen/${o.id}`}
                  className="text-sm text-ink underline-offset-2 hover:underline"
                >
                  Redigera
                </Link>
                <AdminCatalogDeleteButton
                  id={o.id}
                  name={o.name}
                  kind="tillfälle"
                  endpoint="/api/admin/occasions"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
