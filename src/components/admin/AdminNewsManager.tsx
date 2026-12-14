"use client";

import { useEffect, useState } from "react";
import type { NewsPostDto, NewsPostsResponse } from "@/lib/api-contract/types";

type FormState = { title: string; slug: string; body: string; published: boolean };

const emptyForm: FormState = { title: "", slug: "", body: "", published: true };
const fieldClass = "w-full rounded border border-[#c9ab6e]/50 px-3 py-2";

export function AdminNewsManager() {
  const [rows, setRows] = useState<NewsPostDto[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/news");
    if (!res.ok) {
      setError("Kunde inte hämta nyheter.");
      setLoading(false);
      return;
    }
    const data = (await res.json()) as NewsPostsResponse;
    setRows(data.posts ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    const payload = {
      title: form.title,
      slug: form.slug || undefined,
      body: form.body,
      published: form.published,
    };
    const res = editingId
      ? await fetch(`/api/admin/news/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/admin/news", {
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
    setMessage(editingId ? "Nyhet uppdaterad." : "Nyhet skapad.");
    setEditingId(null);
    setForm(emptyForm);
    await load();
  }

  async function onDelete(row: NewsPostDto) {
    if (!window.confirm(`Ta bort nyheten "${row.title}"?`)) {
      return;
    }
    setError(null);
    setMessage(null);
    const res = await fetch(`/api/admin/news/${row.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(Array.isArray(data.errors) ? data.errors.join(" ") : "Kunde inte ta bort.");
      return;
    }
    if (editingId === row.id) {
      setEditingId(null);
      setForm(emptyForm);
    }
    setMessage("Nyhet borttagen.");
    await load();
  }

  return (
    <div className="space-y-8">
      {loading ? <p className="text-sm text-[#5c5346]">Laddar nyheter…</p> : null}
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
      <form onSubmit={(e) => void onSubmit(e)} className="grid gap-4 rounded-lg border border-[#c9ab6e]/40 bg-white/70 p-4">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Rubrik</span>
          <input required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className={fieldClass} name="title" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Slug</span>
          <input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className={fieldClass} name="slug" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Text</span>
          <textarea required value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} className={`${fieldClass} min-h-28`} name="body" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))} name="published" />
          Publicerad på startsidan
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="nm-btn rounded px-4 py-2 text-sm disabled:opacity-60">
            {saving ? "Sparar…" : editingId ? "Spara ändringar" : "Skapa nyhet"}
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
              <p className="font-medium text-[#3f3530]">{row.title}</p>
              <p className="text-xs text-[#5c5346]">{row.published ? "Publicerad" : "Utkast"} · {row.slug}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded border border-[#8a7348] px-3 py-1.5 text-sm"
                onClick={() => {
                  setEditingId(row.id);
                  setForm({ title: row.title, slug: row.slug, body: row.body, published: row.published });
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
