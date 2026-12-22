import { PhysicsMascot } from "@/components/mascot/physics-mascot";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAdminUser } from "@/lib/auth";
import { getProfile } from "@/lib/data/store";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [admin, profile] = await Promise.all([getAdminUser(), getProfile()]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Lewati ke konten
      </a>
      <SiteHeader
        isAdmin={Boolean(admin)}
        profileName={profile.full_name || "Maya Olinvia"}
      />
      <main id="konten" className="flex-1">
        {children}
      </main>
      <SiteFooter profile={profile} />
      <PhysicsMascot />
    </div>
  );
}
