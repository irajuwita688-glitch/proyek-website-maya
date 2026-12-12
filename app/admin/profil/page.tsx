import { CheckCircle2 } from "lucide-react";
import { ProfileEditor } from "@/components/admin/profile-editor";
import { getProfile } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profil Pemilik",
};

export default async function AdminProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [params, profile] = await Promise.all([searchParams, getProfile()]);
  const saved = params.status === "tersimpan";

  return (
    <div>
      {saved ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[12px] leading-relaxed text-emerald-800">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          <p>
            <strong className="font-bold">Profil tersimpan.</strong> Foto dan
            identitas terbaru sudah tampil di beranda.
          </p>
        </div>
      ) : null}

      <ProfileEditor profile={profile} />
    </div>
  );
}
