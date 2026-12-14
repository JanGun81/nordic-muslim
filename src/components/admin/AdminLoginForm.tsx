"use client";

import { useActionState } from "react";
import { adminLogin } from "@/app/admin/login/actions";

export function AdminLoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, pending] = useActionState(adminLogin, undefined);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-[#c9ab6e]/40 bg-white/70 p-5 shadow-sm">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <label className="block text-sm">
        <span className="mb-1 block font-medium">E-post</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          className="w-full rounded border border-[#c9ab6e]/50 bg-white px-3 py-2"
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Lösenord</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          className="w-full rounded border border-[#c9ab6e]/50 bg-white px-3 py-2"
        />
      </label>
      {state?.error ? (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="nm-btn w-full rounded px-4 py-2.5 text-sm font-medium disabled:opacity-60">
        {pending ? "Loggar in…" : "Logga in"}
      </button>
    </form>
  );
}
