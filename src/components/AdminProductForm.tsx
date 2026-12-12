"use client";

/**
 * Formulär för skapa/redigera produkt i admin.
 * Slug fylls automatiskt från produktnamnet – visas bara som förhandsvisning.
 */

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminProductDto, OccasionDto, ProductCategoryDto } from "@/lib/api-contract/types";
import { slugFromName } from "@/lib/slug";

type Props = {
  categories: ProductCategoryDto[];
  occasionsCatalog: OccasionDto[];
  product?: AdminProductDto;
};

export function AdminProductForm({ categories, occasionsCatalog, product }: Props) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [priceSek, setPriceSek] = useState(
    product ? String((product.priceCents / 100).toFixed(0)) : "",
  );
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [stockQuantity, setStockQuantity] = useState(String(product?.stockQuantity ?? 0));
  const [inStock, setInStock] = useState(product?.inStock ?? true);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>(product?.occasions ?? []);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const slug = slugFromName(name);

  function toggleOccasion(occasionSlug: string) {
    setSelectedOccasions((prev) =>
      prev.includes(occasionSlug)
        ? prev.filter((s) => s !== occasionSlug)
        : [...prev, occasionSlug],
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const generatedSlug = slugFromName(name);
    if (!generatedSlug) {
      setError("Namnet måste ge en giltig webbadress (minst en bokstav eller siffra).");
      return;
    }

    setSaving(true);

    const priceCents = Math.round(Number(priceSek) * 100);
    const parsedQuantity = Number(stockQuantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
      setError("Antal måste vara ett icke-negativt heltal.");
      return;
    }

    const payload = {
      name: name.trim(),
      slug: generatedSlug,
      description: description.trim() || null,
      priceCents,
      imageUrl: imageUrl.trim() || null,
      categoryId,
      stockQuantity: parsedQuantity,
      inStock,
      occasions: selectedOccasions,
    };

    try {
      const res = await fetch(
        isEdit ? `/api/admin/products/${product!.id}` : "/api/admin/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as { errors?: string[]; product?: AdminProductDto };
      if (!res.ok) {
        setError(data.errors?.join(" ") ?? "Kunde inte spara.");
        setSaving(false);
        return;
      }
      router.push("/admin/produkter");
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
          Webbadress blir{" "}
          <span className="font-medium text-ink">/produkter/{slug}</span>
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

      <label className="block text-sm">
        <span>Pris (SEK)</span>
        <input
          required
          type="number"
          min={1}
          step={1}
          value={priceSek}
          onChange={(e) => setPriceSek(e.target.value)}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
      </label>

      <label className="block text-sm">
        <span>Antal</span>
        <input
          required
          type="number"
          min={0}
          step={1}
          value={stockQuantity}
          onChange={(e) => setStockQuantity(e.target.value)}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
        <span className="mt-1 block text-xs text-ink-muted">Syns bara i admin, inte i butiken.</span>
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

      <label className="block text-sm">
        <span>Kategori</span>
        <select
          required
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="block text-sm">
        <legend className="text-ink">Tillfällen</legend>
        {occasionsCatalog.length === 0 ? (
          <p className="mt-2 text-xs text-ink-muted">
            Inga tillfällen ännu. Lägg till under{" "}
            <a href="/admin/tillfallen" className="underline">
              Tillfällen
            </a>
            .
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {occasionsCatalog.map((o) => (
              <li key={o.id}>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedOccasions.includes(o.slug)}
                    onChange={() => toggleOccasion(o.slug)}
                  />
                  <span>{o.name}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
        <span>I lager</span>
      </label>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="nm-btn rounded px-4 py-2 text-sm disabled:opacity-60">
          {saving ? "Sparar…" : isEdit ? "Spara ändringar" : "Skapa produkt"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/produkter")}
          className="rounded border border-warm-300 px-4 py-2 text-sm"
        >
          Avbryt
        </button>
      </div>
    </form>
  );
}
