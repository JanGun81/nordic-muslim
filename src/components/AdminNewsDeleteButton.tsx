"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminNewsDeleteButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!window.confirm(`Ta bort nyheten “${title}”?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setBusy(false);
        return;
      }
      router.refresh();
    } catch {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void onDelete()}
      disabled={busy}
      className="text-sm text-red-800 underline-offset-2 hover:underline disabled:opacity-50"
    >
      {busy ? "Tar bort…" : "Ta bort"}
    </button>
  );
}
