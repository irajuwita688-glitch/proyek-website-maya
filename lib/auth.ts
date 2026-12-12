import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./supabase/config";
import { getSupabaseServerClient } from "./supabase/server";

export type AdminUser = {
  email: string | null;
  isDemo: boolean;
};

export async function getAdminUser(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured) {
    const cookieStore = await cookies();
    if (cookieStore.get("demo_admin")?.value === "1") {
      return { email: "maya@demo-lokal", isDemo: true };
    }
    return null;
  }

  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return null;
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    return { email: data.user.email ?? null, isDemo: false };
  } catch (error) {
    console.error("[auth] getAdminUser:", error);
    return null;
  }
}

export async function requireAdmin(nextPath = "/admin"): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}
