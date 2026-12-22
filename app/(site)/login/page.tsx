import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  GraduationCap,
  ImageIcon,
  Presentation,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/brand-logo";
import { LoginForm } from "@/components/login-form";
import { MascotCharacter } from "@/components/mascot/mascot-character";
import { getAdminUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Masuk Admin",
  description: "Halaman masuk untuk mengelola materi dan konten pembelajaran.",
  robots: { index: false, follow: false },
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const admin = await getAdminUser();
  if (admin) redirect("/admin");

  const params = await searchParams;
  const next = safeRedirectPath(params.next);
  const demoMode = !isSupabaseConfigured;

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 hero-glow" />
      <div className="pointer-events-none absolute inset-0 surface-grid opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      <div className="container-page relative grid max-w-6xl items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-16">
        {/* Illustration panel */}
        <div className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-[#08152f] via-brand-900 to-brand-700 p-8 text-white shadow-glow lg:block">
          <div className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(rgba(255,255,255,0.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.25)_1px,transparent_1px)] [background-size:38px_38px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
          <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/15" />
          <span className="pointer-events-none absolute -bottom-20 -left-10 h-60 w-60 rounded-full border border-dashed border-white/10" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-100 ring-1 ring-inset ring-white/15">
              <GraduationCap size={13} />
              Area pengajar
            </div>
            <h1 className="mt-5 max-w-md text-[2.15rem] font-extrabold leading-[1.1] tracking-[-0.035em]">
              Satu ruang untuk merawat materi fisika.
            </h1>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-brand-100/75">
              Setelah masuk, Maya dapat menulis bab baru, menyisipkan rumus
              LaTeX, mengunggah ilustrasi, dan mengatur urutan materi.
            </p>

            <ul className="mt-7 space-y-3">
              {[
                { icon: FileText, text: "CRUD materi dengan editor Markdown" },
                { icon: Sparkles, text: "Pratinjau rumus LaTeX langsung" },
                { icon: ImageIcon, text: "Unggah gambar ke Supabase Storage" },
                { icon: Presentation, text: "Publikasikan atau simpan sebagai draft" },
              ].map((item) => (
                <li
                  key={item.text}
                  className="flex items-start gap-2.5 text-[12.5px] text-brand-50/90"
                >
                  <item.icon size={15} className="mt-0.5 shrink-0 text-amber-300" />
                  {item.text}
                </li>
              ))}
            </ul>

            <div className="relative mt-8 flex items-end justify-between gap-4">
              <div className="max-w-[15rem] rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 backdrop-blur">
                <p className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-amber-300">
                  Elektra
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-brand-100/80">
                  “Aku akan mengingatkan langkah-langkah menulis materi yang
                  rapi. Semangat!”
                </p>
              </div>
              <div className="shrink-0 -mb-4 -mr-3">
                <MascotCharacter size={150} waving decorative />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-4 border-t border-white/10 pt-4 text-[10.5px] text-brand-100/60">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={12} className="text-emerald-300" />
                {isSupabaseConfigured ? "Terhubung Supabase" : "Mode demo lokal"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={12} className="text-emerald-300" />
                Rute /admin terlindungi
              </span>
            </div>
          </div>
        </div>

        {/* Form panel */}
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2.5">
              <BrandMark />
              <div>
                <p className="text-sm font-extrabold leading-none text-ink">
                  Maya Olinvia
                </p>
                <p className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-brand-600">
                  Pendidikan Fisika
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500"
            >
              <ArrowLeft size={13} />
              Beranda
            </Link>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 shadow-lift sm:p-8">
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-700 ring-1 ring-inset ring-brand-100">
                <Sparkles size={11} />
                Admin dashboard
              </div>
              <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-ink">
                Selamat datang kembali
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                Masuk untuk mengelola materi Listrik Statis dan konten
                pembelajaran lainnya.
              </p>
            </div>

            <LoginForm next={next} demoMode={demoMode} />

            <div className="mt-6 hidden items-center justify-center border-t border-line pt-4 lg:flex">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-400 transition hover:text-brand-600"
              >
                <ArrowLeft size={13} />
                Kembali ke halaman utama
              </Link>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] leading-relaxed text-slate-400">
            Dengan masuk, kamu menyetujui bahwa akun ini hanya digunakan oleh
            pengelola situs.
          </p>
        </div>
      </div>
    </section>
  );
}
