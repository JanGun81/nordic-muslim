"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminProductDeleteButton({ productId, productName }: { productId: string; productName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    if (!window.confirm(`Ta bort produkten “${productName}”?`)) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, { method: "DELETE" });
      const data = (await res.json()) as { errors?: string[] };
      if (!res.ok) {
        setError(data.errors?.join(" ") ?? "Kunde inte ta bort.");
        setBusy(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Nätverksfel.");
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onDelete}
        disabled={busy}
        className="text-sm text-red-800 underline-offset-2 hover:underline disabled:opacity-50"
      >
        {busy ? "Tar bort…" : "Ta bort"}
      </button>
      {error ? <span className="text-xs text-red-700">{error}</span> : null}
    </span>
  );
}
