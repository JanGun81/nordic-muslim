import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function PayPalCancelledPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader variant="page" pageTitle="Betalning avbruten" back={{ href: "/kassa", label: "Tillbaka" }} />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-lg">
        <p className="text-gray-700 mb-6">
          PayPal-betalningen avbröts. Ingen order är betald. Varukorgen finns kvar om du vill försöka igen.
        </p>
        <Link href="/kassa" className="nm-btn inline-flex rounded-lg px-4 py-2 font-medium">
          Tillbaka till kassan
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
