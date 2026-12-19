/**
 * Publik nyhetslista.
 */

import Link from "next/link";
import Image from "next/image";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { newsService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

function formatDate(value: Date | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("sv-SE", { dateStyle: "long" }).format(value);
}

export default async function NewsListPage() {
  const posts = await newsService.getPublishedNews();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader variant="page" pageTitle="Nyheter" back={{ href: "/", label: "Startsida" }} />
      <main className="container mx-auto flex-1 px-4 py-8 md:py-10">
        <p className="max-w-xl text-ink-muted">
          Nytt från Nordic Muslim – sortiment, tips och öppettider.
        </p>

        {posts.length === 0 ? (
          <p className="mt-10 text-sm text-ink-muted">Inga nyheter publicerade ännu.</p>
        ) : (
          <ul className="mt-8 space-y-6">
            {posts.map((post) => (
              <li key={post.id} className="border-b border-warm-200 pb-6">
                <Link href={`/nyheter/${post.slug}`} className="group block">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {post.imageUrl ? (
                      <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-warm-50 sm:h-28 sm:w-40">
                        <Image
                          src={post.imageUrl}
                          alt=""
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-ink-muted">
                        {formatDate(post.publishedAt)}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-earth-dark group-hover:underline">
                        {post.title}
                      </h3>
                      {post.excerpt ? (
                        <p className="mt-1 text-sm leading-relaxed text-ink-muted">{post.excerpt}</p>
                      ) : null}
                      <span className="mt-2 inline-block text-sm font-medium text-earth">Läs mer →</span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
