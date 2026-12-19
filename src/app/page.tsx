/**
 * Startsida – samma guld/espresso-utseende som den statiska showroom-sidan,
 * med två vägar in i butiken och senaste nyheter.
 */

import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { newsService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

function formatDate(value: Date | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("sv-SE", { dateStyle: "medium" }).format(value);
}

export default async function HomePage() {
  let latestNews: Awaited<ReturnType<typeof newsService.getPublishedNews>> = [];
  try {
    latestNews = await newsService.getPublishedNews(3);
  } catch {
    latestNews = [];
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant="home" />

      <main className="container mx-auto flex-1 px-4 py-8 md:py-12">
        <h2 className="mb-2 text-2xl font-bold text-earth-dark md:text-3xl">Välkommen</h2>
        <p className="mb-8 max-w-xl text-base leading-relaxed text-ink md:text-lg">
          Nordic Muslim samlar muslimska kläder för vardag och fest – baati, dirac,
          macwiis, khamis, klänningar och mer. Enkelt att beställa, steg för steg
          eller genom att bläddra fritt i sortimentet.
        </p>

        <p className="mb-4 text-sm font-medium uppercase tracking-wider text-ink-muted">
          Så beställer du
        </p>

        <div className="grid max-w-3xl gap-6 md:grid-cols-2">
          <Link
            href="/bestall"
            className="group flex flex-col overflow-hidden rounded-2xl border border-warm-300 bg-[#fffdf7] shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(90,70,35,0.16)]"
          >
            <div className="nm-panel px-5 py-4">
              <span className="text-sm font-medium text-[#d4c8b0]">Hitta din look</span>
              <h3 className="mt-1 text-xl font-bold">Börja här</h3>
            </div>
            <div className="flex-1 px-5 py-4">
              <p className="text-sm leading-relaxed text-ink-muted">
                Välj produkt → storlek → tillbehör → granska → lägg i varukorg.
                Som att beställa vid en skärm – enkelt och tydligt.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-earth group-hover:gap-2 transition-all">
                Starta beställning
                <span aria-hidden>→</span>
              </span>
            </div>
          </Link>

          <Link
            href="/produkter"
            className="group flex flex-col overflow-hidden rounded-2xl border border-warm-300 bg-[#fffdf7] shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(90,70,35,0.16)]"
          >
            <div className="bg-warm-100 px-5 py-4 text-ink">
              <span className="text-sm font-medium text-ink-muted">Bläddra</span>
              <h3 className="mt-1 text-xl font-bold text-earth-dark">Se alla produkter</h3>
            </div>
            <div className="flex-1 px-5 py-4">
              <p className="text-sm leading-relaxed text-ink-muted">
                Utforska hela sortimentet. Filtrera och välj det du vill, lägg i
                varukorg när du är redo.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-earth group-hover:gap-2 transition-all">
                Öppna katalogen
                <span aria-hidden>→</span>
              </span>
            </div>
          </Link>
        </div>

        <section className="mt-12 border-t border-warm-200 pt-8" aria-labelledby="home-news-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <h3 id="home-news-heading" className="text-lg font-semibold text-earth-dark">
              Nyheter
            </h3>
            <Link href="/nyheter" className="text-sm font-medium text-earth hover:underline">
              Alla nyheter →
            </Link>
          </div>
          {latestNews.length === 0 ? (
            <p className="text-sm text-ink-muted">Inga nyheter publicerade ännu.</p>
          ) : (
            <ul className="divide-y divide-warm-300 border-y border-warm-300">
              {latestNews.map((post) => (
                <li key={post.id}>
                  <Link href={`/nyheter/${post.slug}`} className="group flex items-center gap-4 py-4">
                    <span className="relative h-20 w-36 shrink-0 overflow-hidden rounded-lg bg-warm-50">
                      {post.imageUrl ? (
                        <Image
                          src={post.imageUrl}
                          alt=""
                          fill
                          className="object-contain"
                          unoptimized
                        />
                      ) : null}
                    </span>
                    <span className="min-w-0">
                      <p className="text-xs text-ink-muted">{formatDate(post.publishedAt)}</p>
                      <p className="font-medium text-ink group-hover:underline">{post.title}</p>
                      {post.excerpt ? (
                        <p className="mt-0.5 text-sm text-ink-muted line-clamp-2">{post.excerpt}</p>
                      ) : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12 border-t border-warm-200 pt-8">
          <h3 className="mb-3 text-lg font-semibold text-earth-dark">Populära kategorier</h3>
          <div className="flex flex-wrap gap-2">
            {[
              { name: "Baati", slug: "baatis" },
              { name: "Dirac", slug: "dirac" },
              { name: "Macwiis", slug: "macwiis" },
              { name: "Khamis", slug: "khamis" },
              { name: "Klänningar", slug: "klanningar" },
            ].map(({ name, slug }) => (
              <Link
                key={slug}
                href={`/produkter?kategori=${slug}`}
                className="rounded-full border border-warm-300 bg-warm-50 px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-earth hover:text-earth-dark"
              >
                {name}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
