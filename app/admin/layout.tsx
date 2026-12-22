import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { getProfile } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description: "Kelola materi pembelajaran fisika.",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, profile] = await Promise.all([
    requireAdmin("/admin"),
    getProfile(),
  ]);

  return (
    <AdminShell
      user={user}
      profile={{
        fullName: profile.full_name || "Maya Olinvia",
        avatarUrl: profile.avatar_url,
      }}
    >
      {children}
    </AdminShell>
  );
}
