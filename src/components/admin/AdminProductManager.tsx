"use client";

import { useEffect, useState } from "react";
import type {
  CategoriesResponse,
  ProductCategoryDto,
  ProductDto,
  ProductsResponse,
} from "@/lib/api-contract/types";

type FormState = {
  name: string;
  slug: string;
  description: string;
  priceSek: string;
  imageUrl: string;
  categoryId: string;
  stockQuantity: string;
  occasions: string;
};

const emptyForm: FormState = {
  name: "",
  slug: "",
  description: "",
  priceSek: "",
  imageUrl: "",
  categoryId: "",
  stockQuantity: "1",
  occasions: "",
};

function toForm(p: ProductDto): FormState {
  return {
    name: p.name,
    slug: p.slug,
    description: p.description ?? "",
    priceSek: (p.priceCents / 100).toFixed(0),
    imageUrl: p.imageUrl ?? "",
    categoryId: p.categoryId,
    stockQuantity: String(p.stockQuantity ?? (p.inStock ? 1 : 0)),
    occasions: (p.occasions ?? []).join(", "),
  };
}

function parseOccasions(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function AdminProductManager() {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [categories, setCategories] = useState<ProductCategoryDto[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/categories"),
      ]);
      if (!prodRes.ok) {
        throw new Error("Kunde inte hämta produkter.");
      }
      const prodData = (await prodRes.json()) as ProductsResponse;
      setProducts(prodData.products ?? []);
      if (catRes.ok) {
        const catData = (await catRes.json()) as CategoriesResponse;
        setCategories(catData.categories ?? []);
        setForm((prev) =>
          prev.categoryId || !catData.categories?.[0]
            ? prev
            : { ...prev, categoryId: catData.categories[0].id },
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Något gick fel.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function startEdit(p: ProductDto) {
    setEditingId(p.id);
    setForm(toForm(p));
    setMessage(null);
    setError(null);
  }

  function resetForm() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id ?? "",
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const priceSek = Number(form.priceSek.replace(",", "."));
    const stockQuantity = Number(form.stockQuantity);
    if (!Number.isFinite(priceSek) || priceSek < 0) {
      setError("Pris i SEK måste vara ett positivt tal.");
      setSaving(false);
      return;
    }
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      setError("Antal plagg måste vara ett heltal från 0 och uppåt.");
      setSaving(false);
      return;
    }

    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      description: form.description || null,
      priceCents: Math.round(priceSek * 100),
      imageUrl: form.imageUrl || null,
      categoryId: form.categoryId,
      stockQuantity,
      occasions: parseOccasions(form.occasions),
    };

    const res = editingId
      ? await fetch(`/api/admin/products/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(Array.isArray(data.errors) ? data.errors.join(" ") : "Kunde inte spara.");
      return;
    }

    setMessage(editingId ? "Produkt uppdaterad." : "Produkt skapad.");
    resetForm();
    await load();
  }

  async function onDelete(id: string, name: string) {
    if (!window.confirm(`Ta bort produkten "${name}"?`)) {
      return;
    }
    setError(null);
    setMessage(null);
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(Array.isArray(data.errors) ? data.errors.join(" ") : "Kunde inte ta bort.");
      return;
    }
    if (editingId === id) {
      resetForm();
    }
    setMessage("Produkt borttagen.");
    await load();
  }

  return (
    <div className="space-y-8">
      {loading ? <p className="text-sm text-[#5c5346]">Laddar produkter…</p> : null}
      {message ? (
        <p className="rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <section aria-labelledby="product-form-heading">
        <h2 id="product-form-heading" className="font-serif text-2xl text-[#3f3530]">
          {editingId ? "Redigera produkt" : "Ny produkt"}
        </h2>
        <form
          onSubmit={onSubmit}
          className="mt-4 grid gap-4 rounded-lg border border-[#c9ab6e]/40 bg-white/70 p-5 sm:grid-cols-2"
        >
          <label className="block text-sm sm:col-span-1">
            <span className="mb-1 block font-medium">Namn</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded border border-[#c9ab6e]/50 px-3 py-2"
              name="name"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Slug (valfritt)</span>
            <input
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              className="w-full rounded border border-[#c9ab6e]/50 px-3 py-2"
              name="slug"
              placeholder="härleds från namn"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block font-medium">Beskrivning</span>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full rounded border border-[#c9ab6e]/50 px-3 py-2"
              name="description"
              rows={3}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Pris (SEK)</span>
            <input
              required
              inputMode="decimal"
              value={form.priceSek}
              onChange={(e) => setForm((f) => ({ ...f, priceSek: e.target.value }))}
              className="w-full rounded border border-[#c9ab6e]/50 px-3 py-2"
              name="priceSek"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Kategori</span>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              className="w-full rounded border border-[#c9ab6e]/50 px-3 py-2"
              name="categoryId"
            >
              <option value="" disabled>
                Välj kategori
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block font-medium">Bild-URL</span>
            <input
              value={form.imageUrl}
              onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
              className="w-full rounded border border-[#c9ab6e]/50 px-3 py-2"
              name="imageUrl"
              placeholder="/images/…"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block font-medium">Tillfällen (kommaseparerade sluggar)</span>
            <input
              value={form.occasions}
              onChange={(e) => setForm((f) => ({ ...f, occasions: e.target.value }))}
              className="w-full rounded border border-[#c9ab6e]/50 px-3 py-2"
              name="occasions"
              placeholder="vardag, festligt"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Antal plagg</span>
            <input
              required
              value={form.stockQuantity}
              onChange={(e) => setForm((f) => ({ ...f, stockQuantity: e.target.value }))}
              className="w-full rounded border border-[#c9ab6e]/50 px-3 py-2"
              name="stockQuantity"
              inputMode="numeric"
              min={0}
            />
          </label>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button type="submit" disabled={saving} className="nm-btn rounded px-4 py-2 text-sm disabled:opacity-60">
              {saving ? "Sparar…" : editingId ? "Spara ändringar" : "Skapa produkt"}
            </button>
            {editingId ? (
              <button type="button" onClick={resetForm} className="rounded border border-[#8a7348] px-4 py-2 text-sm">
                Avbryt redigering
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section aria-labelledby="product-list-heading">
        <h2 id="product-list-heading" className="font-serif text-2xl text-[#3f3530]">
          Befintliga produkter
        </h2>
        {products.length === 0 && !loading ? (
          <p className="mt-3 text-sm text-[#5c5346]">Inga produkter ännu.</p>
        ) : (
          <ul className="mt-4 divide-y divide-[#c9ab6e]/30 rounded-lg border border-[#c9ab6e]/40 bg-white/70">
            {products.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p className="font-medium text-[#3f3530]">{p.name}</p>
                  <p className="text-xs text-[#5c5346]">
                    {p.slug} · {(p.priceCents / 100).toFixed(0)} kr · {p.category.name} ·{" "}
                    {p.stockQuantity ?? (p.inStock ? 1 : 0)} st
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="rounded border border-[#8a7348] px-3 py-1.5 text-sm"
                  >
                    Redigera
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDelete(p.id, p.name)}
                    className="rounded border border-red-400 px-3 py-1.5 text-sm text-red-800"
                  >
                    Ta bort
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
