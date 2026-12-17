"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminImageField } from "@/components/AdminImageField";
import type { NewsPostDto } from "@/lib/news-dto";
import { slugFromName } from "@/lib/slug";

export function AdminNewsForm({ post }: { post?: NewsPostDto }) {
  const router = useRouter();
  const isEdit = Boolean(post);
  const [title, setTitle] = useState(post?.title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [imageUrl, setImageUrl] = useState(post?.imageUrl ?? "");
  const [published, setPublished] = useState(post?.published ?? false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const slug = slugFromName(title);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const generatedSlug = slugFromName(title);
    if (!generatedSlug) {
      setError("Titeln måste ge en giltig webbadress.");
      return;
    }
    if (!body.trim()) {
      setError("Brödtext krävs.");
      return;
    }
    setSaving(true);
    const payload = {
      title: title.trim(),
      slug: generatedSlug,
      excerpt: excerpt.trim() || null,
      body: body.trim(),
      imageUrl: imageUrl.trim() || null,
      published,
    };
    try {
      const res = await fetch(isEdit ? `/api/admin/news/${post!.id}` : "/api/admin/news", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { errors?: string[] };
      if (!res.ok) {
        setError(data.errors?.join(" ") ?? "Kunde inte spara.");
        setSaving(false);
        return;
      }
      router.push("/admin/nyheter");
      router.refresh();
    } catch {
      setError("Nätverksfel – försök igen.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-4">
      {error ? (
        <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <label className="block text-sm">
        <span>Titel</span>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
      </label>

      {slug ? (
        <p className="text-xs text-ink-muted" data-testid="auto-slug-preview">
          Webbadress blir <span className="font-medium text-ink">/nyheter/{slug}</span>
        </p>
      ) : null}

      <label className="block text-sm">
        <span>Kort ingress</span>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
      </label>

      <label className="block text-sm">
        <span>Brödtext</span>
        <textarea
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={8}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
      </label>

      <AdminImageField value={imageUrl} onChange={setImageUrl} label="Bild" />

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
        <span>Publicerad (syns på sajten)</span>
      </label>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="nm-btn rounded px-4 py-2 text-sm disabled:opacity-60">
          {saving ? "Sparar…" : isEdit ? "Spara ändringar" : "Skapa nyhet"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/nyheter")}
          className="rounded border border-warm-300 px-4 py-2 text-sm"
        >
          Avbryt
        </button>
      </div>
    </form>
  );
}
