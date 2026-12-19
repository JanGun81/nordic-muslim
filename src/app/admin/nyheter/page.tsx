/**
 * Admin: nyhetslista.
 */

import Link from "next/link";
import { AdminNewsDeleteButton } from "@/components/AdminNewsDeleteButton";
import { newsService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

function formatDate(value: Date | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("sv-SE", { dateStyle: "medium" }).format(value);
}

export default async function AdminNewsPage() {
  const posts = await newsService.getAllNews();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Nyheter</h1>
          <p className="mt-1 text-sm text-ink-muted">Publicera inlägg till startsida och /nyheter.</p>
        </div>
        <Link href="/admin/nyheter/ny" className="nm-btn rounded px-4 py-2 text-sm">
          Ny nyhet
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="mt-8 text-sm text-ink-muted">Inga nyheter ännu.</p>
      ) : (
        <ul className="mt-8 divide-y divide-warm-200 border-y border-warm-200">
          {posts.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <Link href={`/admin/nyheter/${p.id}`} className="font-medium text-ink hover:underline">
                  {p.title}
                </Link>
                <p className="text-xs text-ink-muted">
                  {p.slug} · {p.published ? `publicerad ${formatDate(p.publishedAt)}` : "utkast"}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={`/admin/nyheter/${p.id}`}
                  className="text-sm text-ink underline-offset-2 hover:underline"
                >
                  Redigera
                </Link>
                <AdminNewsDeleteButton id={p.id} title={p.title} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
