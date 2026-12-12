"use client";

/**
 * Admin bildfält: välj från sajtens /images-bibliotek, ladda upp ny, eller URL.
 * OS-filväljaren kan inte öppnas i public/images – därför finns biblioteket här.
 */

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type LibraryImage = { imageUrl: string; name: string };

type Props = {
  value: string;
  onChange: (imageUrl: string) => void;
  label?: string;
};

export function AdminImageField({ value, onChange, label = "Bild" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [library, setLibrary] = useState<LibraryImage[] | null>(null);
  const [libraryLoading, setLibraryLoading] = useState(false);

  useEffect(() => {
    if (!libraryOpen || library !== null) return;
    let cancelled = false;
    setLibraryLoading(true);
    fetch("/api/admin/images")
      .then(async (res) => {
        const data = (await res.json()) as { images?: LibraryImage[]; errors?: string[] };
        if (!res.ok) {
          throw new Error(data.errors?.join(" ") ?? "Kunde inte hämta bildbibliotek.");
        }
        if (!cancelled) {
          setLibrary(data.images ?? []);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Kunde inte hämta bildbibliotek.");
          setLibrary([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLibraryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [libraryOpen, library]);

  async function onFileChange(file: File | null) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/uploads", {
        method: "POST",
        body,
      });
      const data = (await res.json()) as { imageUrl?: string; errors?: string[] };
      if (!res.ok || !data.imageUrl) {
        setError(data.errors?.join(" ") ?? "Kunde inte ladda upp.");
        setUploading(false);
        return;
      }
      onChange(data.imageUrl);
      setLibrary(null);
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch {
      setError("Nätverksfel vid uppladdning.");
      setUploading(false);
    }
  }

  function selectFromLibrary(imageUrl: string) {
    onChange(imageUrl);
    setLibraryOpen(false);
    setError(null);
  }

  return (
    <div className="space-y-3 text-sm">
      <span className="block font-medium text-ink">{label}</span>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          data-testid="admin-image-library-open"
          onClick={() => setLibraryOpen((open) => !open)}
          className="rounded border border-warm-300 bg-white px-3 py-2 text-sm hover:bg-warm-50"
        >
          {libraryOpen ? "Stäng bildbibliotek" : "Välj från /images"}
        </button>
        <label className="inline-flex cursor-pointer items-center rounded border border-warm-300 bg-warm-100 px-3 py-2 text-sm font-medium text-ink hover:bg-warm-200">
          {uploading ? "Laddar upp…" : "Ladda upp ny bild"}
          <input
            ref={inputRef}
            type="file"
            accept="image/*,.jpg,.jpeg,.png,.webp,.gif"
            data-testid="admin-image-file"
            aria-label="Ladda upp ny bildfil"
            disabled={uploading}
            onChange={(e) => void onFileChange(e.target.files?.[0] ?? null)}
            className="sr-only"
          />
        </label>
      </div>
      <p className="text-xs text-ink-muted">
        Välj bland bilder som redan finns på sajten under <span className="font-medium">/images</span>,
        eller ladda upp en ny (JPEG, PNG, WebP, GIF).
      </p>

      {libraryOpen ? (
        <div
          className="rounded border border-warm-300 bg-warm-50 p-3"
          data-testid="admin-image-library"
        >
          {libraryLoading ? (
            <p className="text-xs text-ink-muted">Hämtar bilder…</p>
          ) : library && library.length === 0 ? (
            <p className="text-xs text-ink-muted">Inga bilder i /images ännu.</p>
          ) : (
            <ul className="grid max-h-64 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4 md:grid-cols-5">
              {(library ?? []).map((img) => {
                const selected = value === img.imageUrl;
                return (
                  <li key={img.imageUrl}>
                    <button
                      type="button"
                      title={img.name}
                      aria-label={`Välj ${img.name}`}
                      aria-pressed={selected}
                      onClick={() => selectFromLibrary(img.imageUrl)}
                      className={`relative flex h-20 w-full flex-col overflow-hidden rounded border bg-white ${
                        selected
                          ? "border-earth ring-2 ring-earth/40"
                          : "border-warm-200 hover:border-warm-400"
                      }`}
                    >
                      <span className="relative block min-h-0 flex-1">
                        <Image
                          src={img.imageUrl}
                          alt=""
                          fill
                          className="object-contain p-1"
                          unoptimized
                        />
                      </span>
                      <span className="truncate px-1 pb-1 text-[10px] text-ink-muted">{img.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}

      {error ? (
        <p className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      {value ? (
        <div className="flex items-center gap-3">
          <div className="relative h-28 w-28 overflow-hidden rounded border border-warm-200 bg-warm-50">
            <Image src={value} alt="Förhandsvisning" fill className="object-contain p-1" unoptimized />
          </div>
          <p className="break-all text-xs text-ink-muted">{value}</p>
        </div>
      ) : null}

      <label className="block text-xs text-ink-muted">
        <span>Eller klistra in bildadress (valfritt)</span>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2 text-sm text-ink"
          placeholder="/images/..."
          aria-label="Bild-URL"
        />
      </label>
    </div>
  );
}
