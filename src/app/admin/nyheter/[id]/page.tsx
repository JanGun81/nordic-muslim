import { notFound } from "next/navigation";
import { AdminNewsForm } from "@/components/AdminNewsForm";
import { newsService } from "@/lib/core/services";
import { toNewsPostDto } from "@/lib/news-dto";

export const dynamic = "force-dynamic";

export default async function AdminEditNewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await newsService.getNewsById(id);
  if (!post) notFound();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Redigera nyhet</h1>
      <p className="mt-1 text-sm text-ink-muted">{post.title}</p>
      <div className="mt-6">
        <AdminNewsForm post={toNewsPostDto(post)} />
      </div>
    </div>
  );
}
