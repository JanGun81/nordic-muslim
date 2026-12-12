"use client";

/**
 * Admin bildfält: välj fil (uppladdning) + valfri manuell URL.
 */

import Image from "next/image";
import { useRef, useState } from "react";

type Props = {
  value: string;
  onChange: (imageUrl: string) => void;
  label?: string;
};

export function AdminImageField({ value, onChange, label = "Bild" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch {
      setError("Nätverksfel vid uppladdning.");
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2 text-sm">
      <span className="block">{label}</span>

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          data-testid="admin-image-file"
          aria-label="Välj bildfil"
          disabled={uploading}
          onChange={(e) => void onFileChange(e.target.files?.[0] ?? null)}
          className="block w-full max-w-md text-sm text-ink-muted file:mr-3 file:rounded file:border-0 file:bg-warm-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-ink hover:file:bg-warm-200"
        />
        {uploading ? <span className="text-xs text-ink-muted">Laddar upp…</span> : null}
      </div>

      {error ? (
        <p className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      {value ? (
        <div className="relative h-28 w-28 overflow-hidden rounded border border-warm-200 bg-warm-50">
          <Image src={value} alt="Förhandsvisning" fill className="object-contain p-1" unoptimized />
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
