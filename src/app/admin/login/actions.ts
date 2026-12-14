"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";

export async function adminLogin(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const callbackUrlRaw = String(formData.get("callbackUrl") ?? "/admin");
  const callbackUrl =
    callbackUrlRaw.startsWith("/admin") && !callbackUrlRaw.startsWith("//")
      ? callbackUrlRaw
      : "/admin";

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: callbackUrl,
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Fel e-post eller lösenord." };
    }
    throw error;
  }
}
