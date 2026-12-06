"use client";

/**
 * Formulär för skapa/redigera produkt i admin.
 */

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProductCategoryDto, ProductDto } from "@/lib/api-contract/types";

type Props = {
  categories: ProductCategoryDto[];
  product?: ProductDto;
};

function slugFromName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/å/g, "a")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminProductForm({ categories, product }: Props) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [description, setDescription] = useState(product?.description ?? "");
  const [priceSek, setPriceSek] = useState(
    product ? String((product.priceCents / 100).toFixed(0)) : "",
  );
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [inStock, setInStock] = useState(product?.inStock ?? true);
  const [occasions, setOccasions] = useState((product?.occasions ?? []).join(", "));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const priceCents = Math.round(Number(priceSek) * 100);
    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim() || null,
      priceCents,
      imageUrl: imageUrl.trim() || null,
      categoryId,
      inStock,
      occasions: occasions
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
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
      const data = (await res.json()) as { errors?: string[]; product?: ProductDto };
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
          onChange={(e) => {
            const next = e.target.value;
            setName(next);
            if (!slugTouched) {
              setSlug(slugFromName(next));
            }
          }}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
      </label>

      <label className="block text-sm">
        <span>Slug</span>
        <input
          required
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
        />
      </label>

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

      <label className="block text-sm">
        <span>Tillfällen (kommaseparerade sluggar)</span>
        <input
          value={occasions}
          onChange={(e) => setOccasions(e.target.value)}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
          placeholder="vardag, festligt"
        />
      </label>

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
