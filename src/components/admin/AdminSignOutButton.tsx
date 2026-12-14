"use client";

import { signOut } from "next-auth/react";

export function AdminSignOutButton() {
  return (
    <button
      type="button"
      className="nm-btn rounded px-3 py-1.5 text-sm"
      onClick={() => void signOut({ callbackUrl: "/admin/login" })}
    >
      Logga ut
    </button>
  );
}
