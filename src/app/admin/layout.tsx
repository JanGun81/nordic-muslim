import Link from "next/link";
import { auth } from "@/lib/auth";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";

export const metadata = {
  title: "Admin – Nordic Muslim",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="min-h-screen bg-[linear-gradient(165deg,#f7f2e8_0%,#efe6d4_45%,#e8dcc8_100%)] text-[#3a3226]">
      <header className="border-b border-[#c9ab6e]/50 bg-[#3f3530] text-[#f5f0e8]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="font-serif text-xl tracking-wide text-[#c9ab6e]">Nordic Muslim</p>
            <p className="text-xs uppercase tracking-[0.18em] text-[#d4c8b0]">Admin</p>
          </div>
          {isAdmin ? (
            <nav className="flex flex-wrap items-center gap-4 text-sm" aria-label="Adminmeny">
              <Link href="/admin" className="hover:text-[#c9ab6e]">
                Översikt
              </Link>
              <Link href="/admin/produkter" className="hover:text-[#c9ab6e]">
                Produkter
              </Link>
              <Link href="/admin/kategorier" className="hover:text-[#c9ab6e]">
                Kategorier
              </Link>
              <Link href="/admin/tillfallen" className="hover:text-[#c9ab6e]">
                Tillfällen
              </Link>
              <Link href="/admin/nyheter" className="hover:text-[#c9ab6e]">
                Nyheter
              </Link>
              <Link href="/" className="hover:text-[#c9ab6e]">
                Till butiken
              </Link>
              <AdminSignOutButton />
            </nav>
          ) : null}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
