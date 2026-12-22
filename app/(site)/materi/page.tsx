import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Clock3,
  FlaskConical,
  Layers,
  Presentation,
  Sigma,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { MascotCharacter } from "@/components/mascot/mascot-character";
import { Tex } from "@/components/math/tex";
import {
  ChapterReadBadge,
  StudyProgressSummary,
} from "@/components/learning/study-progress";
import { buttonStyles } from "@/components/ui/button";
import { getMaterials, getTopics } from "@/lib/data/store";
import { CHAPTER_FORMULAS } from "@/lib/formulas";
import { formatDate, readingTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Materi Listrik Statis",
  description:
    "Lima bab Listrik Statis: muatan listrik, Hukum Coulomb, medan listrik, potensial listrik, serta kapasitor dan penerapannya.",
  alternates: { canonical: "/materi" },
  openGraph: {
    title: "Materi Listrik Statis · Maya Olinvia",
    description:
      "Lima bab Listrik Statis dengan rumus yang dirender rapi, contoh soal, pembahasan, dan mode fokus untuk mengajar.",
    url: "/materi",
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

export default async function MateriPage() {
  const [materials, topics] = await Promise.all([
    getMaterials(),
    getTopics(),
  ]);

  const totalMinutes = materials.reduce(
    (total, material) => total + readingTime(material.content_markdown),
    0,
  );
  const topic = topics.find((item) => item.slug === "listrik-statis") ?? topics[0];

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div className="pointer-events-none absolute inset-0 surface-grid opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" />

        <div className="container-page relative py-12 sm:py-16">
          <nav className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Link href="/" className="transition hover:text-brand-600">
              Beranda
            </Link>
            <span>/</span>
            <span className="text-slate-600">Materi</span>
          </nav>

          <div className="mt-5 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50/70 px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-brand-700">
              <BookOpen size={12} />
              Pusat materi · Listrik statis
            </div>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-5xl">
              Pahami listrik statis,{" "}
              <span className="text-gradient">dari muatan sampai kapasitor.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              {topic?.description ??
                "Materi tersusun bertahap dengan rumus yang dirender rapi, contoh soal, dan pembahasan yang bisa dibuka-tutup."}{" "}
              Setiap bab bisa dibaca langsung, dicetak, atau ditampilkan dalam
              mode fokus saat mengajar.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11.5px] font-bold text-slate-600 shadow-sm">
              <Layers size={13} className="text-brand-600" />
              {materials.length} bab
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11.5px] font-bold text-slate-600 shadow-sm">
              <Clock3 size={13} className="text-brand-600" />
              ± {totalMinutes} menit baca
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11.5px] font-bold text-slate-600 shadow-sm">
              <Sigma size={13} className="text-amber-600" />
              Rumus KaTeX
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11.5px] font-bold text-slate-600 shadow-sm">
              <Presentation size={13} className="text-brand-600" />
              Mode fokus
            </span>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-10">
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-[0.14em] text-slate-400">
                Daftar bab
              </h2>
              <span className="text-[11px] font-semibold text-slate-400">
                {materials.length} materi diterbitkan
              </span>
            </div>

            <div className="mb-5">
              <StudyProgressSummary
                slugs={materials.map((material) => material.slug)}
              />
            </div>

            {materials.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
                <p className="text-sm font-bold text-ink">
                  Belum ada materi yang diterbitkan.
                </p>
                <p className="mt-1 text-xs text-muted">
                  Masuk ke dashboard admin untuk menambahkan materi pertama.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {materials.map((material, index) => (
                  <Link
                    key={material.id}
                    href={`/materi/${material.slug}`}
                    className="group relative flex gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift sm:p-5"
                  >
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 font-mono text-[13px] font-extrabold text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-brand-600 group-hover:text-white">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 ring-1 ring-inset ring-brand-100">
                          Bab {material.order_index}
                        </span>
                        <ChapterReadBadge slug={material.slug} />
                        <span className="text-[10.5px] font-medium text-slate-400">
                          Diperbarui {formatDate(material.updated_at)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-[16.5px] font-extrabold leading-snug tracking-[-0.02em] text-ink transition group-hover:text-brand-700 sm:text-lg">
                        {material.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 max-w-2xl text-[12.5px] leading-relaxed text-slate-500">
                        {material.summary}
                      </p>

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md border border-slate-100 bg-slate-50 px-2 py-1 text-[12px] text-slate-600">
                          <Tex>{CHAPTER_FORMULAS[material.slug] ?? "F = ma"}</Tex>
                        </span>
                        <span className="inline-flex items-center gap-3 text-[11px] font-bold text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 size={11} />
                            {readingTime(material.content_markdown)} mnt
                          </span>
                          <span className="inline-flex items-center gap-1 text-brand-700">
                            Pelajari
                            <ArrowRight
                              size={13}
                              className="transition-transform group-hover:translate-x-0.5"
                            />
                          </span>
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <aside className="self-start space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Alur belajar yang disarankan
              </p>
              <ol className="mt-4 space-y-4">
                {[
                  {
                    title: "Kenali muatannya",
                    text: "Pahami proton, elektron, dan cara benda menjadi bermuatan.",
                  },
                  {
                    title: "Hitung gayanya",
                    text: "Gunakan Hukum Coulomb, lalu latih resultan gaya.",
                  },
                  {
                    title: "Petakan medannya",
                    text: "Hubungkan gaya dengan medan, potensial, dan energi.",
                  },
                  {
                    title: "Coba di simulasi",
                    text: "Buka lab virtual untuk melihat konsepnya bergerak.",
                  },
                ].map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 font-mono text-[10px] font-extrabold text-brand-700 ring-1 ring-brand-100">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[12.5px] font-extrabold text-ink">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                        {step.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
              <div className="flex items-start gap-2.5">
                <MascotCharacter size={52} mood="happy" decorative />
                <div>
                  <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-700">
                    <Sparkles size={11} />
                    Catatan Elektra
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-amber-950/75">
                    Saat mengajar, buka salah satu bab lalu aktifkan Mode Fokus.
                    Tampilan akan membesar dan sidebar disembunyikan.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 p-5 text-white shadow-glow">
              <span className="absolute -right-8 -top-8 h-24 w-24 rounded-full border border-white/15" />
              <FlaskConical size={22} className="text-amber-300" />
              <p className="mt-3 text-sm font-extrabold leading-snug">
                Sudah paham teorinya?
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-brand-100/80">
                Uji pemahamanmu dengan menggeser muatan di laboratorium virtual.
              </p>
              <Link
                href="/simulasi"
                className={buttonStyles({
                  variant: "amber",
                  size: "sm",
                  className: "mt-3 w-full",
                })}
              >
                Buka Simulasi
                <ArrowRight size={13} />
              </Link>
            </div>

            <p className="px-1 text-[10.5px] leading-relaxed text-slate-400">
              Semua materi dapat diakses gratis tanpa akun. Login hanya
              diperlukan untuk mengelola konten.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
