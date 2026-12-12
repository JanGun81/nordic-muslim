"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { slugFromName } from "@/lib/slug";

type OccasionFormValue = {
  id: string;
  name: string;
  sortOrder: number;
  imageUrl: string | null;
};

export function AdminOccasionForm({ occasion }: { occasion?: OccasionFormValue }) {
  const router = useRouter();
  const isEdit = Boolean(occasion);
  const [name, setName] = useState(occasion?.name ?? "");
  const [sortOrder, setSortOrder] = useState(String(occasion?.sortOrder ?? 0));
  const [imageUrl, setImageUrl] = useState(occasion?.imageUrl ?? "");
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
      sortOrder: Number.parseInt(sortOrder, 10) || 0,
      imageUrl: imageUrl.trim() || null,
    };
    try {
      const res = await fetch(
        isEdit ? `/api/admin/occasions/${occasion!.id}` : "/api/admin/occasions",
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
      router.push("/admin/tillfallen");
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
          Internt id blir <span className="font-medium text-ink">{slug}</span>
        </p>
      ) : null}
      <label className="block text-sm">
        <span>Ordning (lägre = tidigare i wizarden)</span>
        <input
          type="number"
          step={1}
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
      </label>
      <label className="block text-sm">
        <span>Bild-URL</span>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
          placeholder="/images/..."
        />
      </label>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="nm-btn rounded px-4 py-2 text-sm disabled:opacity-60">
          {saving ? "Sparar…" : isEdit ? "Spara ändringar" : "Skapa tillfälle"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/tillfallen")}
          className="rounded border border-warm-300 px-4 py-2 text-sm"
        >
          Avbryt
        </button>
      </div>
    </form>
  );
}
