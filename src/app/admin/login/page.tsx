/**
 * Admin-inloggning (ADM-001).
 */

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { auth, signIn } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const session = await auth();
  if (session?.user?.role === "ADMIN") {
    redirect("/admin");
  }

  const params = await searchParams;
  const callbackUrl = params.callbackUrl && params.callbackUrl.startsWith("/admin")
    ? params.callbackUrl
    : "/admin";
  const showError = params.error === "CredentialsSignin" || params.error === "1";

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-semibold text-ink">Logga in</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Skyddad yta för sortiment. Endast administratörskonto.
      </p>

      {showError ? (
        <p className="mt-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          Fel e-post eller lösenord.
        </p>
      ) : null}

      <form
        className="mt-6 space-y-4"
        action={async (formData) => {
          "use server";
          try {
            await signIn("admin-credentials", {
              email: String(formData.get("email") ?? ""),
              password: String(formData.get("password") ?? ""),
              redirectTo: callbackUrl,
            });
          } catch (error) {
            if (error instanceof AuthError) {
              redirect(`/admin/login?error=1&callbackUrl=${encodeURIComponent(callbackUrl)}`);
            }
            throw error;
          }
        }}
      >
        <label className="block text-sm" htmlFor="admin-email">
          <span className="text-ink">E-post</span>
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            autoComplete="username"
            className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
          />
        </label>
        <label className="block text-sm" htmlFor="admin-password">
          <span className="text-ink">Lösenord</span>
          <input
            id="admin-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1 w-full rounded border border-warm-300 bg-white px-3 py-2"
          />
        </label>
        <button type="submit" className="nm-btn w-full rounded px-4 py-2.5 text-sm font-medium">
          Logga in
        </button>
      </form>
    </div>
  );
}
