import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Gauge,
  MousePointerClick,
  Presentation,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { Tex } from "@/components/math/tex";
import { MascotCharacter } from "@/components/mascot/mascot-character";
import { SimulationTabs } from "@/components/simulations/simulation-tabs";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Laboratorium Simulasi Listrik Statis",
  description:
    "Simulasi interaktif Hukum Coulomb dan medan listrik: geser muatan, ubah jarak, dan amati gaya serta garis medan secara real-time.",
  alternates: { canonical: "/simulasi" },
  openGraph: {
    title: "Laboratorium Simulasi Listrik Statis · Maya Olinvia",
    description:
      "Geser muatan, ubah jarak, dan amati gaya Coulomb serta garis medan listrik secara real-time di laboratorium virtual.",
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
};

const TEACHING_STEPS = [
  {
    icon: MousePointerClick,
    title: "Prediksi sebelum menggeser",
    text: "Minta siswa menebak: apa yang terjadi pada gaya jika jarak diperkecil? Baru ubah slider bersama-sama.",
  },
  {
    icon: SlidersHorizontal,
    title: "Ubah satu variabel",
    text: "Jaga muatan tetap, ubah jaraknya. Lalu jaga jarak, ubah muatannya. Diskusikan pola yang muncul.",
  },
  {
    icon: Compass,
    title: "Hubungkan arah dan tanda",
    text: "Tanyakan mengapa panah menjauh pada muatan sejenis dan mendekat pada muatan berbeda jenis.",
  },
];

export default function SimulasiPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div className="pointer-events-none absolute inset-0 surface-grid opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-amber-100/50 blur-3xl" />

        <div className="container-page relative py-12 sm:py-16">
          <nav className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Link href="/" className="transition hover:text-brand-600">
              Beranda
            </Link>
            <span>/</span>
            <span className="text-slate-600">Simulasi</span>
          </nav>

          <div className="mt-5 grid items-end gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-teal-700">
                <Zap size={12} />
                Laboratorium virtual
              </div>
              <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-5xl">
                Eksperimen listrik statis,{" "}
                <span className="text-gradient">langsung di layar.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                Dua simulasi untuk demonstrasi kelas maupun belajar mandiri.
                Semua perhitungan dilakukan real-time menggunakan satuan
                fisika yang benar, dengan tampilan yang nyaman diproyeksikan.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <Badge variant="brand">
                  <Gauge size={12} />
                  Hukum Coulomb
                </Badge>
                <Badge variant="green">
                  <Compass size={12} />
                  Medan listrik
                </Badge>
                <Badge variant="slate">
                  <MousePointerClick size={12} />
                  Drag &amp; drop
                </Badge>
                <Badge variant="amber">
                  <Presentation size={12} />
                  Siap proyektor
                </Badge>
              </div>
            </div>

            <div className="hidden items-center gap-3 rounded-2xl border border-line bg-white/80 p-3 pr-5 shadow-soft backdrop-blur lg:flex">
              <MascotCharacter size={78} waving decorative />
              <div className="max-w-[13rem]">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-600">
                  Elektra siap memandu
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                  Klik maskot di pojok kanan untuk tips selama demonstrasi.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page -mt-1 py-8 sm:py-10">
        <div className="rounded-3xl border border-line bg-white p-3 shadow-lift sm:p-5 lg:p-6">
          <SimulationTabs />
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="grid gap-4 md:grid-cols-3">
          {TEACHING_STEPS.map((step, index) => (
            <div
              key={step.title}
              className="rounded-2xl border border-line bg-white p-5 shadow-soft"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <step.icon size={17} />
                </span>
                <span className="font-mono text-[11px] font-bold text-slate-300">
                  0{index + 1}
                </span>
              </div>
              <p className="mt-3 text-[13.5px] font-extrabold text-ink">
                {step.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {step.text}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-amber-100">
                <Sparkles size={15} />
              </span>
              <h2 className="text-sm font-extrabold text-ink">
                Rumus di balik simulasi
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Simulasi menggunakan konstanta Coulomb{" "}
              <Tex>{"k = 8{,}99 \\times 10^9\\ \\text{N}\\cdot\\text{m}^2/\\text{C}^2"}</Tex>{" "}
              dan satuan SI di balik layar. Muatan ditampilkan dalam
              mikro-coulomb, jarak dalam sentimeter.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                  Gaya Coulomb
                </p>
                <div className="mt-2 overflow-x-auto py-0.5 text-sm">
                  <Tex block>{"F = k\\,\\frac{|q_1 q_2|}{r^2}"}</Tex>
                </div>
                <p className="mt-1 text-[10.5px] text-slate-500">
                  Makin dekat dan makin besar muatan → gaya makin kuat.
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                  Kuat medan listrik
                </p>
                <div className="mt-2 overflow-x-auto py-0.5 text-sm">
                  <Tex block>{"\\vec{E} = k\\,\\frac{q}{r^2}\\,\\hat{r}"}</Tex>
                </div>
                <p className="mt-1 text-[10.5px] text-slate-500">
                  Arah keluar dari muatan positif, masuk ke muatan negatif.
                </p>
              </div>
            </div>

            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                "Nilai gaya dan medan dihitung ulang real-time.",
                "Arah panah mengikuti tanda muatan.",
                "Satuan ditampilkan dalam N dan N/C.",
                "Preset membantu menyiapkan skenario kelas.",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-[11.5px] leading-relaxed text-slate-600"
                >
                  <CheckCircle2
                    size={13}
                    className="mt-0.5 shrink-0 text-emerald-500"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-900 p-6 text-white shadow-glow">
            <span className="absolute -right-10 -top-10 h-36 w-36 rounded-full border border-white/15" />
            <span className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full border border-dashed border-white/10" />
            <BookOpen size={22} className="text-amber-300" />
            <h2 className="mt-3 text-lg font-extrabold leading-snug">
              Ingin memahami rumusnya lebih dulu?
            </h2>
            <p className="mt-2 text-[12px] leading-relaxed text-brand-100/80">
              Baca bab Hukum Coulomb dan Medan Listrik, lengkap dengan contoh
              soal serta pembahasan langkah demi langkah.
            </p>
            <div className="mt-5 space-y-2">
              <Link
                href="/materi/hukum-coulomb"
                className={buttonStyles({
                  variant: "amber",
                  size: "sm",
                  className: "w-full",
                })}
              >
                Baca Hukum Coulomb
                <ArrowRight size={13} />
              </Link>
              <Link
                href="/materi/medan-listrik"
                className={buttonStyles({
                  variant: "ghost",
                  size: "sm",
                  className:
                    "w-full border border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white",
                })}
              >
                Baca Medan Listrik
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
