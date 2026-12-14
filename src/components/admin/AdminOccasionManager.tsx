"use client";

import { useEffect, useState } from "react";

type OccasionRow = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  imageUrl: string | null;
};

type FormState = { name: string; slug: string; sortOrder: string; imageUrl: string };

const emptyForm: FormState = { name: "", slug: "", sortOrder: "0", imageUrl: "" };
const fieldClass = "w-full rounded border border-[#c9ab6e]/50 px-3 py-2";

export function AdminOccasionManager() {
  const [rows, setRows] = useState<OccasionRow[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/occasions");
    if (!res.ok) {
      setError("Kunde inte hämta tillfällen.");
      setLoading(false);
      return;
    }
    const data = (await res.json()) as { occasions: OccasionRow[] };
    setRows(data.occasions ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const sortOrder = Number(form.sortOrder);
    if (!Number.isInteger(sortOrder)) {
      setError("Ordning måste vara ett heltal.");
      return;
    }
    setSaving(true);
    setError(null);
    setMessage(null);
    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      sortOrder,
      imageUrl: form.imageUrl || null,
    };
    const res = editingId
      ? await fetch(`/api/admin/occasions/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/admin/occasions", {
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
    setMessage(editingId ? "Tillfälle uppdaterat." : "Tillfälle skapat.");
    setEditingId(null);
    setForm(emptyForm);
    await load();
  }

  async function onDelete(row: OccasionRow) {
    if (!window.confirm(`Ta bort tillfället "${row.name}"?`)) {
      return;
    }
    setError(null);
    setMessage(null);
    const res = await fetch(`/api/admin/occasions/${row.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(Array.isArray(data.errors) ? data.errors.join(" ") : "Kunde inte ta bort.");
      return;
    }
    if (editingId === row.id) {
      setEditingId(null);
      setForm(emptyForm);
    }
    setMessage("Tillfälle borttaget.");
    await load();
  }

  return (
    <div className="space-y-8">
      {loading ? <p className="text-sm text-[#5c5346]">Laddar tillfällen…</p> : null}
      {error ? (
        <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-900" role="status">
          {message}
        </p>
      ) : null}
      <form onSubmit={(e) => void onSubmit(e)} className="grid gap-4 rounded-lg border border-[#c9ab6e]/40 bg-white/70 p-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Namn</span>
          <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={fieldClass} name="name" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Slug</span>
          <input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className={fieldClass} name="slug" placeholder="vardag" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Ordning</span>
          <input required value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))} className={fieldClass} name="sortOrder" inputMode="numeric" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Bild-URL</span>
          <input value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} className={fieldClass} name="imageUrl" placeholder="/images/…" />
        </label>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button type="submit" disabled={saving} className="nm-btn rounded px-4 py-2 text-sm disabled:opacity-60">
            {saving ? "Sparar…" : editingId ? "Spara ändringar" : "Skapa tillfälle"}
          </button>
          {editingId ? (
            <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="rounded border border-[#8a7348] px-4 py-2 text-sm">
              Avbryt redigering
            </button>
          ) : null}
        </div>
      </form>
      <ul className="divide-y divide-[#c9ab6e]/30 rounded-lg border border-[#c9ab6e]/40 bg-white/70">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="font-medium text-[#3f3530]">{row.name}</p>
              <p className="text-xs text-[#5c5346]">{row.slug} · ordning {row.sortOrder}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded border border-[#8a7348] px-3 py-1.5 text-sm"
                onClick={() => {
                  setEditingId(row.id);
                  setForm({
                    name: row.name,
                    slug: row.slug,
                    sortOrder: String(row.sortOrder),
                    imageUrl: row.imageUrl ?? "",
                  });
                  setMessage(null);
                  setError(null);
                }}
              >
                Redigera
              </button>
              <button type="button" className="rounded border border-red-400 px-3 py-1.5 text-sm text-red-800" onClick={() => void onDelete(row)}>
                Ta bort
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
