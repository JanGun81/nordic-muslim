/**
 * Publik nyhetsdetalj.
 */

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { newsService } from "@/lib/core/services";

export const dynamic = "force-dynamic";

function formatDate(value: Date | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("sv-SE", { dateStyle: "long" }).format(value);
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await newsService.getPublishedBySlug(slug);
  if (!post) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        variant="page"
        pageTitle="Nyheter"
        back={{ href: "/nyheter", label: "Alla nyheter" }}
      />
      <main className="container mx-auto flex-1 px-4 py-8 md:py-10">
        <article className="mx-auto max-w-2xl">
          <p className="text-xs uppercase tracking-wider text-ink-muted">
            {formatDate(post.publishedAt)}
          </p>
          <h2 className="mt-2 text-3xl font-bold text-earth-dark">{post.title}</h2>
          {post.excerpt ? (
            <p className="mt-3 text-lg leading-relaxed text-ink-muted">{post.excerpt}</p>
          ) : null}
          {post.imageUrl ? (
            <div className="mt-6 max-w-sm overflow-hidden rounded-2xl bg-warm-50">
              <Image
                src={post.imageUrl}
                alt=""
                width={640}
                height={480}
                className="h-auto w-full object-contain"
                unoptimized
              />
            </div>
          ) : null}
          <div className="mt-6 whitespace-pre-wrap text-base leading-relaxed text-ink">{post.body}</div>
          <p className="mt-10">
            <Link href="/nyheter" className="text-sm font-medium text-earth hover:underline">
              ← Tillbaka till nyheter
            </Link>
          </p>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
