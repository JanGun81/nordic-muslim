import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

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

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-serif text-3xl text-[#3f3530]">Logga in</h1>
      <p className="mt-2 text-sm text-[#5c5346]">
        Endast administratörer kan hantera sortimentet.
      </p>
      {params.error ? (
        <p className="mt-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          Inloggningen misslyckades. Kontrollera e-post och lösenord.
        </p>
      ) : null}
      <div className="mt-6">
        <AdminLoginForm callbackUrl={callbackUrl} />
      </div>
    </div>
  );
}
