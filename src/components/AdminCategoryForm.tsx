"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { slugFromName } from "@/lib/slug";

type CategoryFormValue = {
  id: string;
  name: string;
  description: string | null;
};

export function AdminCategoryForm({ category }: { category?: CategoryFormValue }) {
  const router = useRouter();
  const isEdit = Boolean(category);
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const slug = slugFromName(name);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const generatedSlug = slugFromName(name);
    if (!generatedSlug) {
      setError("Namnet måste ge en giltig webbadress.");
      return;
    }
    setSaving(true);
    const payload = {
      name: name.trim(),
      slug: generatedSlug,
      description: description.trim() || null,
    };
    try {
      const res = await fetch(
        isEdit ? `/api/admin/categories/${category!.id}` : "/api/admin/categories",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as { errors?: string[] };
      if (!res.ok) {
        setError(data.errors?.join(" ") ?? "Kunde inte spara.");
        setSaving(false);
        return;
      }
      router.push("/admin/kategorier");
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
        <span>Namn</span>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
      </label>
      {slug ? (
        <p className="text-xs text-ink-muted" data-testid="auto-slug-preview">
          Filterlänk blir{" "}
          <span className="font-medium text-ink">/produkter?kategori={slug}</span>
        </p>
      ) : null}
      <label className="block text-sm">
        <span>Beskrivning</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
      </label>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="nm-btn rounded px-4 py-2 text-sm disabled:opacity-60">
          {saving ? "Sparar…" : isEdit ? "Spara ändringar" : "Skapa kategori"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/kategorier")}
          className="rounded border border-warm-300 px-4 py-2 text-sm"
        >
          Avbryt
        </button>
      </div>
    </form>
  );
}
