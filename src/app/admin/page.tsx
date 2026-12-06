/**
 * Admin startsida / översikt (ADM-002).
 */

import Link from "next/link";

export default function AdminHomePage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Översikt</h1>
      <p className="mt-2 max-w-xl text-sm text-ink-muted">
        Här administrerar du Nordic Muslim. Börja med produkterna – skapa, redigera eller ta bort
        sortiment utan att röra koden.
      </p>
      <ul className="mt-8 space-y-3">
        <li>
          <Link
            href="/admin/produkter"
            className="inline-flex items-center gap-2 border-b border-accent-light pb-0.5 text-ink hover:text-accent-dark"
          >
            Hantera produkter
          </Link>
        </li>
      </ul>
    </div>
  );
}
