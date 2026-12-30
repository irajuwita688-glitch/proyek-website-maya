import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  FlaskConical,
  Sparkles,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { LabsExperience } from "@/components/simulations/labs/labs-experience";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Laboratorium Virtual Listrik Statis",
  description:
    "Tiga laboratorium virtual interaktif listrik statis: Human Static Lab (rambut berdiri), Static Electricity Catcher (menangkap kertas dengan balon), dan Electric Field Explorer (ruang medan listrik 3D).",
  alternates: { canonical: "/simulasi" },
  openGraph: {
    title: "Laboratorium Virtual Listrik Statis · Maya Olinvia",
    description:
      "Coba tiga lab interaktif: rambut berdiri di generator Van de Graaff, tangkap kertas dengan balon bermuatan, dan jelajahi medan listrik 3D.",
    url: "/simulasi",
    type: "website",
    images: [
      {
        url: "/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Maya Olinvia · Belajar Fisika Listrik Statis",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Laboratorium Virtual Listrik Statis · Maya Olinvia",
    description:
      "Tiga laboratorium virtual interaktif listrik statis: rambut berdiri, tangkap partikel, dan dunia medan listrik 3D.",
    images: ["/og-cover.png"],
  },
};

const QUICK_STATS = [
  { icon: FlaskConical, label: "Lab interaktif", value: "3" },
  { icon: Sparkles, label: "Tanpa login", value: "100%" },
  { icon: Zap, label: "Fisika real-time", value: "Langsung" },
];

export default function SimulasiPage() {
  return (
    <div className="lab-theme lab-grid-bg relative overflow-hidden">
      {/* Pendar dekoratif latar */}
      <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-28 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />

      <section className="container-page relative pb-14 pt-8 sm:pb-16 sm:pt-10">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500"
        >
          <Link href="/" className="transition hover:text-cyan-300">
            Beranda
          </Link>
          <span aria-hidden>/</span>
          <span className="text-slate-300">Laboratorium Virtual</span>
        </nav>

        <div className="mt-5 grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-400/10 px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-cyan-200">
              <FlaskConical size={12} />
              Laboratorium Virtual · 3 Lab Interaktif
            </div>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.06] tracking-[-0.035em] text-white sm:text-5xl">
              Tiga laboratorium fisika,{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-300 bg-clip-text text-transparent">
                langsung di layar.
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300/85 sm:text-[15px]">
              Rambut yang berdiri karena tolakan muatan, balon yang menangkap
              kertas netral, dan ruang medan listrik 3D yang bisa kamu susun
              sendiri. Semua interaktif, lengkap dengan petunjuk dan penjelasan
              ilmiah di setiap lab.
            </p>
          </div>

          <dl className="grid w-full grid-cols-3 gap-2.5 sm:w-auto sm:min-w-[23rem]">
            {QUICK_STATS.map((item) => (
              <div key={item.label} className="lab-panel-soft px-3 py-3">
                <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                  <item.icon size={12} className="shrink-0 text-cyan-300" />
                  {item.label}
                </dt>
                <dd className="mt-1.5 text-lg font-extrabold tracking-tight text-white">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-9">
          <LabsExperience />
        </div>

        <div className="mt-12 grid gap-4 rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-inset ring-amber-300/25">
              <BookOpen size={18} />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-white">
                Mau memahami rumusnya lebih dulu?
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Baca bab Hukum Coulomb dan Medan Listrik, lengkap dengan contoh
                soal dan pembahasan langkah demi langkah.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/materi/hukum-coulomb"
              className={buttonStyles({ variant: "amber", size: "sm" })}
            >
              Hukum Coulomb
              <ArrowRight size={13} />
            </Link>
            <Link
              href="/materi/medan-listrik"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-bold text-slate-100 transition hover:bg-white/10"
            >
              Medan Listrik
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
