"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export type AuthState = { error?: string };

function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "/admin";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/admin";
}

export async function signInAction(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!isSupabaseConfigured) {
    return {
      error:
        "Supabase belum dikonfigurasi. Gunakan mode demo di bawah untuk menjelajahi dashboard.",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!email || !password) {
    return { error: "Email dan kata sandi wajib diisi." };
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return { error: "Klien Supabase tidak tersedia. Periksa variabel lingkungan." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return {
      error:
        error.message === "Invalid login credentials"
          ? "Email atau kata sandi tidak cocok. Coba lagi."
          : `Gagal masuk: ${error.message}`,
    };
  }

  redirect(next);
}

export async function demoLoginAction(formData: FormData) {
  if (isSupabaseConfigured) {
    redirect("/login");
  }

  const cookieStore = await cookies();
  cookieStore.set("demo_admin", "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  redirect(safeNext(formData.get("next")));
}
