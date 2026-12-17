/**
 * Admin startsida / översikt (ADM-002).
 */

import Link from "next/link";

const links = [
  {
    href: "/admin/produkter",
    title: "Hantera produkter",
    description: "Skapa, redigera och ta bort sortiment.",
  },
  {
    href: "/admin/kategorier",
    title: "Hantera kategorier",
    description: "Meny och filter i butiken.",
  },
  {
    href: "/admin/tillfallen",
    title: "Hantera tillfällen",
    description: "Val i beställningswizarden.",
  },
  {
    href: "/admin/nyheter",
    title: "Hantera nyheter",
    description: "Inlägg till startsida och /nyheter.",
  },
] as const;

export default function AdminHomePage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Översikt</h1>
      <p className="mt-2 max-w-xl text-sm text-ink-muted">
        Här administrerar du Nordic Muslim – sortiment, kategorier, tillfällen och nyheter utan att
        röra koden.
      </p>
      <ul className="mt-8 space-y-4">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-flex flex-col gap-0.5 border-b border-accent-light pb-0.5 text-ink hover:text-accent-dark"
            >
              <span className="font-medium">{link.title}</span>
              <span className="text-xs text-ink-muted">{link.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
