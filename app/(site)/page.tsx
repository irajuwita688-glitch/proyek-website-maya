import type { Metadata } from "next";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock3,
  FlaskConical,
  GraduationCap,
  Mail,
  MousePointerClick,
  Presentation,
  Quote,
  Sigma,
  Sparkles,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { MascotCharacter } from "@/components/mascot/mascot-character";
import { Tex } from "@/components/math/tex";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getMaterials, getProfile } from "@/lib/data/store";
import { CHAPTER_FORMULAS } from "@/lib/formulas";
import { OWNER_EMAIL } from "@/lib/site";
import { readingTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [materials, profile] = await Promise.all([
    getMaterials(),
    getProfile(),
  ]);
  const chapters = materials.slice(0, 5);
  const initials =
    profile.full_name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "MO";

  return (
    <>
      {/* ---------------------------------------------------------------- */}
      {/*  HERO                                                            */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative overflow-hidden hero-glow">
        <div className="pointer-events-none absolute inset-0 surface-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />

        <div className="container-page relative grid items-center gap-14 py-14 lg:grid-cols-[1.03fr_0.97fr] lg:gap-10 lg:py-20 xl:py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700 shadow-sm backdrop-blur">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute h-1.5 w-1.5 animate-ping rounded-full bg-brand-500 opacity-75" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-brand-600" />
              </span>
              Media pembelajaran interaktif · Listrik statis
            </div>

            <h1 className="mt-5 text-[2.35rem] font-extrabold leading-[1.06] tracking-[-0.035em] text-ink sm:text-5xl lg:text-[3.5rem] xl:text-[3.9rem]">
              Fisika yang{" "}
              <span className="relative inline-block">
                <span className="text-gradient">bisa dilihat</span>
                <svg
                  className="absolute -bottom-2 left-0 w-full text-amber-400"
                  viewBox="0 0 300 14"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M3 10C60 3 140 2 297 7"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              , dicoba, dan dipahami.
            </h1>

            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
              Halo, saya{" "}
              <strong className="font-extrabold text-ink">
                {profile.full_name}
              </strong>
              . Saya mahasiswa Pendidikan Fisika yang membangun ruang belajar ini
              agar konsep listrik statis tidak berhenti di rumus — tetapi bisa
              digeser, dihitung, dan diamati langsung di layar.
            </p>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap size={15} className="text-brand-600" />
                {profile.university}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Atom size={15} className="text-brand-600" />
                {profile.department}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen size={15} className="text-brand-600" />
                {profile.faculty}
              </span>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/materi"
                className={buttonStyles({ size: "lg", className: "group" })}
              >
                Mulai Belajar Listrik Statis
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/simulasi"
                className={buttonStyles({ variant: "secondary", size: "lg" })}
              >
                <FlaskConical size={17} className="text-brand-600" />
                Buka Simulasi Virtual
              </Link>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 divide-x divide-line border-t border-line pt-5">
              <div className="pr-4">
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Materi
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
                  {chapters.length}
                  <span className="ml-1 text-xs font-bold text-muted">bab</span>
                </dd>
              </div>
              <div className="px-4">
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Simulasi
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
                  3
                  <span className="ml-1 text-xs font-bold text-muted">lab</span>
                </dd>
              </div>
              <div className="pl-4">
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Akses
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
                  100
                  <span className="text-sm">%</span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-[30rem]">
            <div className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-brand-300/30 via-transparent to-amber-200/40 blur-2xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/70 p-3 shadow-lift backdrop-blur">
              <div className="relative overflow-hidden rounded-[1.5rem] border border-brand-100/80 bg-gradient-to-br from-brand-50 via-white to-amber-50 px-5 pb-4 pt-5">
                <div className="absolute inset-0 surface-grid opacity-50" />
                <div className="relative flex items-center justify-between">
                  <Badge variant="brand">
                    <Sparkles size={12} />
                    Maskot Elektra
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 ring-1 ring-emerald-100">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    siap membantu
                  </span>
                </div>

                <div className="relative mx-auto mt-1 flex h-[17rem] items-center justify-center sm:h-[19rem]">
                  <span className="absolute h-56 w-56 rounded-full border border-brand-200/70 sm:h-64 sm:w-64" />
                  <span className="absolute h-44 w-44 rounded-full border border-dashed border-brand-200/70 sm:h-52 sm:w-52" />
                  <span className="absolute right-6 top-6 h-3 w-3 rounded-full bg-amber-400 shadow-[0_0_0_6px_rgba(251,191,36,0.18)]" />
                  <span className="absolute bottom-10 left-4 h-2 w-2 rounded-full bg-brand-400" />
                  <MascotCharacter
                    size={252}
                    waving
                    className="animate-float"
                  />
                </div>

                <div className="relative rounded-2xl border border-brand-100 bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-600">
                    Elektra berkata
                  </p>
                  <p className="mt-1 text-[13px] font-medium leading-relaxed text-slate-600">
                    “Hai! Aku elektron yang akan menemanimu. Mau mulai dari
                    muatan, gaya Coulomb, atau langsung ke laboratorium?”
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -left-5 bottom-36 hidden animate-float-slow rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lift backdrop-blur lg:block">
              <p className="text-[9.5px] font-extrabold uppercase tracking-[0.15em] text-slate-400">
                Hukum Coulomb
              </p>
              <div className="mt-1 text-[15px] text-ink">
                <Tex>{"F = k\\,\\frac{|q_1 q_2|}{r^2}"}</Tex>
              </div>
            </div>

            <div className="absolute -right-3 top-10 hidden items-center gap-2.5 rounded-2xl border border-line bg-white/95 px-3 py-2.5 shadow-lift backdrop-blur xl:flex">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={`Foto ${profile.full_name}`}
                  width={96}
                  height={96}
                  decoding="async"
                  className="h-9 w-9 rounded-full object-cover object-[50%_28%] ring-2 ring-brand-100"
                />
              ) : (
                <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-extrabold text-white">
                  {initials}
                </span>
              )}
              <span>
                <span className="block text-[11.5px] font-extrabold leading-tight text-ink">
                  {profile.full_name}
                </span>
                <span className="block max-w-[10rem] truncate text-[10px] font-semibold text-brand-600">
                  {profile.department}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  FEATURE STRIP                                                   */}
      {/* ---------------------------------------------------------------- */}
      <section className="border-y border-line bg-white">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-3 sm:gap-8">
          {[
            {
              icon: BookOpen,
              title: "Materi terstruktur",
              text: "Lima bab berurutan, dari muatan sampai kapasitor, lengkap dengan contoh soal.",
            },
            {
              icon: MousePointerClick,
              title: "3 lab virtual",
              text: "Rambut berdiri, tangkap partikel, dan jelajahi medan listrik 3D.",
            },
            {
              icon: Presentation,
              title: "Ramah proyektor",
              text: "Mode fokus memperbesar teks dan menyembunyikan gangguan saat mengajar.",
            },
          ].map((feature) => (
            <div key={feature.title} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <feature.icon size={18} />
              </span>
              <div>
                <p className="text-[13.5px] font-extrabold text-ink">
                  {feature.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  {feature.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  CHAPTERS                                                        */}
      {/* ---------------------------------------------------------------- */}
      <section className="container-page py-16 sm:py-20" id="materi">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
              Peta belajar
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              {chapters.length === 5
                ? "Lima bab"
                : `${chapters.length || "Belum ada"} bab`}
              , satu alur yang runtut.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              Mulai dari konsep paling dasar, lalu naik perlahan sampai
              penerapan listrik statis di perangkat sehari-hari.
            </p>
          </div>
          <Link
            href="/materi"
            className="group inline-flex items-center gap-1.5 self-start text-sm font-bold text-brand-700 sm:self-auto"
          >
            Lihat semua materi
            <ArrowRight
              size={15}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {chapters.map((chapter, index) => {
            const wide = index === 0;
            return (
              <Link
                key={chapter.id}
                href={`/materi/${chapter.slug}`}
                className={
                  wide
                    ? "group relative overflow-hidden rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 p-6 text-white shadow-glow transition hover:-translate-y-1 hover:shadow-lift md:col-span-2"
                    : "group relative flex flex-col rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                }
              >
                {wide ? (
                  <>
                    <span className="absolute -right-16 -top-16 h-48 w-48 rounded-full border border-white/15" />
                    <span className="absolute -bottom-20 right-10 h-44 w-44 rounded-full border border-dashed border-white/15" />
                    <div className="relative flex items-center justify-between">
                      <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-50 ring-1 ring-inset ring-white/20">
                        Mulai dari sini
                      </span>
                      <span className="font-mono text-3xl font-bold text-white/25">
                        01
                      </span>
                    </div>
                    <h3 className="relative mt-5 max-w-md text-2xl font-extrabold leading-tight tracking-tight">
                      {chapter.title}
                    </h3>
                    <p className="relative mt-2 max-w-md text-[13px] leading-relaxed text-brand-100/90">
                      {chapter.summary}
                    </p>
                    <div className="relative mt-6 flex items-center justify-between">
                      <span className="rounded-lg bg-white/10 px-2.5 py-1.5 text-[13px] ring-1 ring-inset ring-white/20">
                        <Tex>{"q = n \\cdot e"}</Tex>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                        Pelajari bab
                        <ArrowRight
                          size={14}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 font-mono text-[11px] font-extrabold text-brand-700 ring-1 ring-brand-100">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        Bab {index + 1}
                      </span>
                    </div>
                    <h3 className="mt-4 text-[15.5px] font-extrabold leading-snug tracking-tight text-ink">
                      {chapter.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                      {chapter.summary}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <span className="rounded-md bg-slate-50 px-2 py-1 text-[12px] text-slate-600 ring-1 ring-inset ring-slate-100">
                        <Tex>{CHAPTER_FORMULAS[chapter.slug] ?? "F = ma"}</Tex>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600">
                        <Clock3 size={11} />
                        {readingTime(chapter.content_markdown)} mnt
                      </span>
                    </div>
                  </>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  SIMULATION SPOTLIGHT                                            */}
      {/* ---------------------------------------------------------------- */}
      <section className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#08152f] via-brand-900 to-brand-700 px-6 py-10 shadow-glow sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.2)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)]" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-400/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_0.95fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-100 ring-1 ring-inset ring-white/15">
                <FlaskConical size={13} />
                Laboratorium virtual
              </div>
              <h2 className="mt-4 max-w-xl text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-white sm:text-[2.6rem]">
                Tiga laboratorium virtual, satu pengalaman belajar.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-brand-100/80 sm:text-[15px]">
                Coba eksperimen rambut berdiri di generator Van de Graaff,
                tangkap potongan kertas dengan balon bermuatan, lalu jelajahi
                ruang medan listrik 3D. Semua interaktif dan langsung di
                peramban.
              </p>

              <ul className="mt-6 space-y-2.5">
                {[
                  "Human Static Lab — rambut berdiri karena tolakan muatan sejenis",
                  "Static Electricity Catcher — tiga level menangkap partikel",
                  "Electric Field Explorer — susun muatan di ruang medan 3D",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13px] text-brand-50/90"
                  >
                    <CheckCircle2
                      size={16}
                      className="mt-0.5 shrink-0 text-amber-300"
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/simulasi"
                  className={buttonStyles({
                    variant: "amber",
                    size: "lg",
                    className: "group",
                  })}
                >
                  <Zap size={17} />
                  Buka Laboratorium Virtual
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
                <Link
                  href="/materi/hukum-coulomb"
                  className={buttonStyles({
                    variant: "ghost",
                    size: "lg",
                    className:
                      "border border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white",
                  })}
                >
                  Baca Hukum Coulomb dulu
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-100/80">
                    Hukum Coulomb
                  </p>
                  <span className="rounded-full bg-red-400/20 px-2 py-0.5 text-[9.5px] font-bold text-red-100">
                    gaya
                  </span>
                </div>
                <svg viewBox="0 0 300 112" className="mt-2 h-24 w-full" aria-hidden>
                  <defs>
                    <marker
                      id="home-arrow-left"
                      markerWidth="7"
                      markerHeight="7"
                      refX="5"
                      refY="3.5"
                      orient="auto"
                    >
                      <path d="M0,0 L7,3.5 L0,7 Z" fill="#fca5a5" />
                    </marker>
                    <marker
                      id="home-arrow-right"
                      markerWidth="7"
                      markerHeight="7"
                      refX="5"
                      refY="3.5"
                      orient="auto"
                    >
                      <path d="M0,0 L7,3.5 L0,7 Z" fill="#93c5fd" />
                    </marker>
                  </defs>
                  <line
                    x1="58"
                    y1="58"
                    x2="242"
                    y2="58"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                  />
                  <line
                    x1="86"
                    y1="52"
                    x2="130"
                    y2="52"
                    stroke="#fca5a5"
                    strokeWidth="3"
                    markerEnd="url(#home-arrow-left)"
                  />
                  <line
                    x1="214"
                    y1="52"
                    x2="170"
                    y2="52"
                    stroke="#93c5fd"
                    strokeWidth="3"
                    markerEnd="url(#home-arrow-right)"
                  />
                  <line
                    x1="58"
                    y1="74"
                    x2="28"
                    y2="74"
                    stroke="#fca5a5"
                    strokeWidth="3"
                  />
                  <line
                    x1="242"
                    y1="74"
                    x2="272"
                    y2="74"
                    stroke="#93c5fd"
                    strokeWidth="3"
                  />
                  <circle cx="58" cy="62" r="21" fill="#ef4444" stroke="#fecaca" strokeWidth="2" />
                  <path d="M49 62H67M58 53V71" stroke="white" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="242" cy="62" r="21" fill="#3b82f6" stroke="#bfdbfe" strokeWidth="2" />
                  <path d="M233 62H251" stroke="white" strokeWidth="3" strokeLinecap="round" />
                  <text x="150" y="94" textAnchor="middle" fill="rgba(219,234,254,0.7)" fontSize="10" fontFamily="monospace">
                    r
                  </text>
                </svg>
                <p className="mt-1 text-[11px] leading-relaxed text-brand-100/60">
                  Dua muatan berbeda jenis menarik dengan gaya yang sama besar.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-100/80">
                    Garis medan listrik
                  </p>
                  <span className="rounded-full bg-teal-400/20 px-2 py-0.5 text-[9.5px] font-bold text-teal-100">
                    medan
                  </span>
                </div>
                <svg viewBox="0 0 300 112" className="mt-2 h-24 w-full" aria-hidden>
                  <defs>
                    <marker
                      id="home-field-arrow"
                      markerWidth="6"
                      markerHeight="6"
                      refX="5"
                      refY="3"
                      orient="auto"
                    >
                      <path d="M0,0 L6,3 L0,6 Z" fill="rgba(165,243,252,0.65)" />
                    </marker>
                  </defs>
                  {[
                    "M70 40 C120 16 200 16 246 52",
                    "M68 56 C118 42 196 46 245 62",
                    "M70 72 C120 88 200 88 246 72",
                    "M58 30 C20 50 20 66 56 80",
                    "M258 30 C292 50 292 66 258 80",
                  ].map((path, index) => (
                    <path
                      key={index}
                      d={path}
                      fill="none"
                      stroke="rgba(165,243,252,0.4)"
                      strokeWidth="1.6"
                      markerEnd="url(#home-field-arrow)"
                    />
                  ))}
                  <circle cx="58" cy="56" r="17" fill="#ef4444" stroke="#fecaca" strokeWidth="2" />
                  <path d="M51 56H65M58 49V63" stroke="white" strokeWidth="2.6" strokeLinecap="round" />
                  <circle cx="242" cy="56" r="17" fill="#3b82f6" stroke="#bfdbfe" strokeWidth="2" />
                  <path d="M235 56H249" stroke="white" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="150" cy="86" r="5" fill="#2dd4bf" />
                  <circle cx="150" cy="86" r="9" fill="none" stroke="rgba(45,212,191,0.5)" strokeDasharray="2 3" />
                </svg>
                <p className="mt-1 text-[11px] leading-relaxed text-brand-100/60">
                  Garis keluar dari muatan positif dan masuk ke muatan negatif.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  PROFILE                                                         */}
      {/* ---------------------------------------------------------------- */}
      <section className="container-page py-16 sm:py-24" id="profil">
        <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-brand-200/40 via-transparent to-amber-200/40 blur-xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-white p-5 shadow-lift">
              <div className="relative overflow-hidden rounded-[1.4rem] bg-gradient-to-br from-brand-700 via-brand-600 to-brand-900 p-6 pb-24 text-white">
                <span className="absolute -right-10 -top-10 h-36 w-36 rounded-full border border-white/15" />
                <span className="absolute -right-4 top-8 h-24 w-24 rounded-full border border-dashed border-white/15" />

                <div className="relative flex items-center gap-4">
                  <div className="relative shrink-0">
                    <div
                      className={`grid aspect-[3/4] w-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white/10 shadow-[0_10px_30px_-10px_rgba(2,6,23,0.8)] ring-2 ring-white/40 ${
                        profile.avatar_url ? "" : "border-2 border-dashed border-white/40 ring-0"
                      }`}
                    >
                      {profile.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={profile.avatar_url}
                          alt={`Foto ${profile.full_name}`}
                          width={720}
                          height={958}
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-xl font-extrabold tracking-tight text-white/85">
                          {initials}
                        </span>
                      )}
                    </div>
                    {profile.avatar_url ? null : (
                      <span
                        className="absolute -bottom-2 -right-2 grid h-7 w-7 place-items-center rounded-full bg-amber-400 text-brand-900 ring-2 ring-brand-700"
                        title="Tempat foto profil pemilik"
                      >
                        <Camera size={13} />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-100/80">
                      Portofolio akademik
                    </p>
                    <p className="mt-1.5 text-2xl font-extrabold leading-tight tracking-tight">
                      {profile.full_name}
                    </p>
                    <p className="mt-1 text-[12px] font-medium leading-snug text-brand-100/80">
                      {profile.role_title}
                    </p>
                  </div>
                </div>

                <div className="relative mt-5 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ring-white/15">
                    {profile.department}
                  </span>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ring-white/15">
                    {profile.university}
                  </span>
                </div>
                <div className="absolute bottom-0 right-3">
                  <MascotCharacter size={128} decorative />
                </div>
              </div>

              <div className="-mt-10 space-y-3 relative">
                <div className="rounded-xl border border-line bg-white p-3.5 shadow-soft">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                    Institusi
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {profile.university}
                  </p>
                  <p className="text-[11.5px] text-muted">{profile.faculty}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-line bg-canvas p-3">
                    <GraduationCap size={16} className="text-brand-600" />
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Status
                    </p>
                    <p className="text-xs font-bold text-ink">Mahasiswa</p>
                  </div>
                  <div className="rounded-xl border border-line bg-canvas p-3">
                    <Sigma size={16} className="text-amber-600" />
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Fokus
                    </p>
                    <p className="text-xs font-bold text-ink">Listrik Statis</p>
                  </div>
                </div>
                <a
                  href={`mailto:${OWNER_EMAIL}`}
                  data-testid="profile-owner-email"
                  className="flex items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 shadow-soft transition hover:border-brand-200 hover:bg-brand-50/50"
                  aria-label={`Kirim email ke pemilik dan pengelola website, ${OWNER_EMAIL}`}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                    <Mail size={15} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Kontak pemilik &amp; pengelola website
                    </span>
                    <span className="mt-0.5 block break-all text-[12px] font-bold text-ink">
                      {OWNER_EMAIL}
                    </span>
                  </span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:pt-4">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
              Tentang pengajar
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              Belajar fisika dengan rasa penasaran, bukan rasa takut.
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              <p>
                {profile.bio ? (
                  <>
                    Saya <strong className="text-ink">{profile.full_name}</strong>,{" "}
                    {profile.bio}
                  </>
                ) : (
                  <>
                    Saya <strong className="text-ink">{profile.full_name}</strong>,
                    mahasiswa Program Studi Pendidikan Fisika, Fakultas Ilmu
                    Pendidikan, Universitas Nurul Huda. Saya percaya bahwa konsep
                    fisika yang rumit bisa menjadi ramah ketika siswa bisa melihat
                    dan mencobanya sendiri.
                  </>
                )}
              </p>
              <p>
                Karena itu, web ini menggabungkan tiga hal: portofolio akademik
                saya, materi Listrik Statis yang tersusun rapi, dan laboratorium
                simulasi interaktif yang bisa dipakai saat mengajar di kelas
                maupun belajar mandiri di rumah.
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                "Materi ditulis bertahap dengan bahasa sehari-hari.",
                "Rumus dirender rapi, nyaman dibaca di layar kelas.",
                "Tiga lab virtual menghitung fisika secara real-time.",
                "Pembahasan soal bisa dibuka-tutup untuk diskusi.",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 shadow-sm"
                >
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-brand-600"
                  />
                  <p className="text-[12.5px] font-medium leading-relaxed text-slate-600">
                    {item}
                  </p>
                </div>
              ))}
            </div>

            <blockquote className="mt-7 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5">
              <Quote size={20} className="text-amber-400" />
              <p className="mt-2 text-[15px] font-semibold leading-relaxed text-amber-950/80">
                “Fisika bukan kumpulan rumus untuk dihafal. Ia adalah cara
                bertanya tentang dunia — dan cara menemukan jawabannya.”
              </p>
              <footer className="mt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-700/70">
                — {profile.full_name}
              </footer>
            </blockquote>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/materi"
                className={buttonStyles({ size: "md", className: "group" })}
              >
                <BookOpen size={16} />
                Jelajahi materi
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/login"
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                Masuk sebagai pengajar
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/*  FINAL CTA                                                       */}
      {/* ---------------------------------------------------------------- */}
      <section className="container-page">
        <div className="relative overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-r from-brand-50 via-white to-amber-50 px-6 py-10 text-center shadow-soft sm:px-10 sm:py-14">
          <div className="absolute inset-0 surface-grid opacity-40" />
          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto mb-4 flex justify-center">
              <MascotCharacter size={92} waving decorative />
            </div>
            <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
              Siap melihat listrik statis bergerak?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
              Mulai dari bab pertama, atau langsung buka laboratorium virtual
              dan eksperimen dengan muatan. Elektra akan menemani di pojok
              kanan.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/materi" className={buttonStyles({ size: "lg" })}>
                <BookOpen size={17} />
                Mulai dari Bab 1
              </Link>
              <Link
                href="/simulasi"
                className={buttonStyles({ variant: "secondary", size: "lg" })}
              >
                <FlaskConical size={17} className="text-brand-600" />
                Coba Simulasi
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
