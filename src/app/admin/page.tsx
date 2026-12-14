import Link from "next/link";

export default function AdminHomePage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-[#3f3530]">Adminöversikt</h1>
      <p className="mt-2 max-w-xl text-sm text-[#5c5346]">
        Hantera sortimentet utan att röra kod. Välj en sektion nedan.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        <li>
          <Link
            href="/admin/produkter"
            className="block rounded-lg border border-[#c9ab6e]/40 bg-white/70 px-5 py-6 transition hover:border-[#c9ab6e]"
          >
            <span className="font-serif text-xl text-[#3f3530]">Produkter</span>
            <p className="mt-2 text-sm text-[#5c5346]">Skapa, redigera och ta bort produkter, inklusive antal i lager.</p>
          </Link>
        </li>
        <li>
          <Link
            href="/admin/kategorier"
            className="block rounded-lg border border-[#c9ab6e]/40 bg-white/70 px-5 py-6 transition hover:border-[#c9ab6e]"
          >
            <span className="font-serif text-xl text-[#3f3530]">Kategorier</span>
            <p className="mt-2 text-sm text-[#5c5346]">Namn och slug för sortimentet.</p>
          </Link>
        </li>
        <li>
          <Link
            href="/admin/tillfallen"
            className="block rounded-lg border border-[#c9ab6e]/40 bg-white/70 px-5 py-6 transition hover:border-[#c9ab6e]"
          >
            <span className="font-serif text-xl text-[#3f3530]">Tillfällen</span>
            <p className="mt-2 text-sm text-[#5c5346]">Steg 1 i beställningswizarden.</p>
          </Link>
        </li>
        <li>
          <Link
            href="/admin/nyheter"
            className="block rounded-lg border border-[#c9ab6e]/40 bg-white/70 px-5 py-6 transition hover:border-[#c9ab6e]"
          >
            <span className="font-serif text-xl text-[#3f3530]">Nyheter</span>
            <p className="mt-2 text-sm text-[#5c5346]">Texter som syns på startsidan.</p>
          </Link>
        </li>
      </ul>
    </div>
  );
}
