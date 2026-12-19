/**
 * Admin-layout – egen navigation, utan butikens kategorirail-känsla.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Admin ska inte indexeras. Ingen publik länk i butiken – endast bokmärkt URL. */
export const metadata: Metadata = {
  title: "Administration · Nordic Muslim",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div
      data-admin-shell
      className="min-h-screen bg-[linear-gradient(165deg,#f7f1e6_0%,#efe4d0_45%,#faf6ee_100%)]"
    >
      <header className="nm-panel border-b border-[#c9ab6e]/35">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#d4c8b0]">Nordic Muslim</p>
            <Link href={isAdmin ? "/admin" : "/admin/login"} className="text-lg font-semibold text-[#f5f0e8]">
              Administration
            </Link>
          </div>
          {isAdmin ? (
            <nav className="flex flex-wrap items-center gap-3 text-sm" aria-label="Admin">
              <Link href="/admin" className="text-[#f5f0e8]/95 hover:text-white">
                Översikt
              </Link>
              <Link href="/admin/produkter" className="text-[#f5f0e8]/95 hover:text-white">
                Produkter
              </Link>
              <Link href="/admin/kategorier" className="text-[#f5f0e8]/95 hover:text-white">
                Kategorier
              </Link>
              <Link href="/admin/tillfallen" className="text-[#f5f0e8]/95 hover:text-white">
                Tillfällen
              </Link>
              <Link href="/admin/nyheter" className="text-[#f5f0e8]/95 hover:text-white">
                Nyheter
              </Link>
              <Link href="/" className="text-[#d4c8b0] hover:text-white">
                Till butiken
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/admin/login" });
                }}
              >
                <button type="submit" className="rounded border border-[#c9ab6e]/60 px-3 py-1.5 text-[#f5f0e8]">
                  Logga ut
                </button>
              </form>
            </nav>
          ) : null}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
