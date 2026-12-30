"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  countClearedLevels,
  emptyLabProgress,
  isLabId,
  LAB_PROGRESS_EVENT,
  LAB_STORAGE_KEY,
  readLabProgress,
  type LabId,
  type LabProgress,
} from "@/lib/labs";
import { formatSci } from "@/lib/utils";
import { FieldExplorerLab } from "./field-explorer-lab";
import { HumanStaticLab } from "./human-static-lab";
import { LabIllustration } from "./lab-illustrations";
import { StaticCatcherLab } from "./static-catcher-lab";

type LabMeta = {
  id: LabId;
  number: string;
  name: string;
  short: string;
  description: string;
  skills: string[];
  accent: string;
  glow: string;
};

const LABS: LabMeta[] = [
  {
    id: "human",
    number: "01",
    name: "Human Static Lab",
    short: "Rambut Berdiri",
    description:
      "Dekatkan karakter ke generator Van de Graaff dan saksikan rambutnya berdiri karena tolakan muatan sejenis.",
    skills: ["Konduksi muatan", "Gaya tolak Coulomb"],
    accent: "#22d3ee",
    glow: "rgba(34,211,238,0.28)",
  },
  {
    id: "catcher",
    number: "02",
    name: "Static Electricity Catcher",
    short: "Tangkap Partikel",
    description:
      "Kendalikan balon bermuatan untuk menangkap potongan kertas yang jatuh di tiga level dengan tantangan berbeda.",
    skills: ["Polarisasi benda netral", "3 level tantangan"],
    accent: "#f472b6",
    glow: "rgba(244,114,182,0.26)",
  },
  {
    id: "field",
    number: "03",
    name: "Electric Field Explorer",
    short: "Dunia Medan Listrik",
    description:
      "Jelajahi ruang medan 3D: tambah muatan, geser posisinya, dan amati garis medan serta gaya yang berubah seketika.",
    skills: ["Garis medan listrik", "Superposisi & vektor gaya"],
    accent: "#a78bfa",
    glow: "rgba(167,139,250,0.28)",
  },
];

type LabSummary = {
  started: boolean;
  done: boolean;
  badge: string;
  badgeTone: "done" | "started" | "new";
  label: string;
  detail: string;
  percent: number;
};

function summarize(id: LabId, progress: LabProgress): LabSummary {
  if (id === "human") {
    const data = progress.human;
    if (!data || data.runs === 0) {
      return {
        started: false,
        done: false,
        badge: "Baru",
        badgeTone: "new",
        label: "Belum dicoba",
        detail: "Mulai percobaan pertama untuk melihat rambut berdiri.",
        percent: 0,
      };
    }
    const pct = Math.round(data.maxLift * 100);
    const done = pct >= 60;
    return {
      started: true,
      done,
      badge: done ? "Tercapai" : "Berjalan",
      badgeTone: done ? "done" : "started",
      label: done ? "Eksperimen dikuasai" : "Eksperimen berjalan",
      detail: `${data.runs}× percobaan · angkatan rambut maks ${pct}%`,
      percent: Math.max(8, Math.min(100, pct)),
    };
  }

  if (id === "catcher") {
    const data = progress.catcher;
    const cleared = countClearedLevels(data);
    const best = data?.bestScore ?? 0;
    if (!data || (best === 0 && cleared === 0)) {
      return {
        started: false,
        done: false,
        badge: "Baru",
        badgeTone: "new",
        label: "Belum dicoba",
        detail: "Tiga level tantangan menanti untuk ditaklukkan.",
        percent: 0,
      };
    }
    const done = cleared >= 3;
    return {
      started: true,
      done,
      badge: done ? "Tuntas" : "Berjalan",
      badgeTone: done ? "done" : "started",
      label: done ? "Semua level selesai" : `${cleared}/3 level selesai`,
      detail: `Rekor skor ${best} kertas · ${cleared}/3 level`,
      percent: done ? 100 : Math.max(8, Math.round((cleared / 3) * 100)),
    };
  }

  const data = progress.field;
  if (!data || data.explorations === 0) {
    return {
      started: false,
      done: false,
      badge: "Baru",
      badgeTone: "new",
      label: "Belum dicoba",
      detail: "Tambahkan muatan dan pindahkan sensor medan.",
      percent: 0,
    };
  }
  const done = data.maxCharges >= 6;
  return {
    started: true,
    done,
    badge: done ? "Maksimal" : "Berjalan",
    badgeTone: done ? "done" : "started",
    label: done ? "6 muatan dijelajahi" : "Ruang medan dijelajahi",
    detail: `${data.explorations}× sesi · ${data.maxCharges} muatan · gaya maks ${formatSci(data.bestForce, 1)} N`,
    percent: Math.max(12, Math.min(100, Math.round((Math.max(2, data.maxCharges) / 6) * 100))),
  };
}

export function LabsExperience() {
  const [activeLab, setActiveLab] = useState<LabId | null>(null);
  const [progress, setProgress] = useState<LabProgress>(emptyLabProgress);
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reduceMotion = useReducedMotion();

  // Sinkronkan dengan URL (?lab=...) + kelas body untuk tema gelap.
  useEffect(() => {
    document.body.classList.add("labs-route");

    const readLocation = () => {
      const params = new URLSearchParams(window.location.search);
      const lab = params.get("lab");
      setActiveLab(isLabId(lab) ? lab : null);
    };
    readLocation();

    const onPopState = () => readLocation();
    window.addEventListener("popstate", onPopState);
    return () => {
      document.body.classList.remove("labs-route");
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  // Baca progres dari localStorage dan ikuti pembaruan dari dalam lab.
  useEffect(() => {
    const refresh = () => setProgress(readLabProgress());
    refresh();
    const onCustom = () => refresh();
    const onStorage = (event: StorageEvent) => {
      if (event.key === LAB_STORAGE_KEY) refresh();
    };
    window.addEventListener(LAB_PROGRESS_EVENT, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(LAB_PROGRESS_EVENT, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Gulirkan lab ke layar (baik saat masuk lewat kartu maupun tautan langsung
  // `?lab=...`), lalu pindahkan fokus ke judul setelah transisi masuk.
  useEffect(() => {
    if (!activeLab) return;
    const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";
    const scrollTimer = window.setTimeout(() => {
      rootRef.current?.scrollIntoView({ behavior, block: "start" });
    }, 80);
    const focusTimer = window.setTimeout(() => {
      headingRef.current?.focus({ preventScroll: true });
    }, 480);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(focusTimer);
    };
  }, [activeLab, reduceMotion]);

  const scrollToHub = () => {
    const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";
    window.requestAnimationFrame(() => {
      rootRef.current?.scrollIntoView({ behavior, block: "start" });
    });
  };

  const enterLab = (id: LabId) => {
    window.history.pushState({ lab: id }, "", `/simulasi?lab=${id}`);
    setActiveLab(id);
  };

  const exitLab = () => {
    window.history.pushState({ lab: null }, "", "/simulasi");
    setActiveLab(null);
    scrollToHub();
  };

  const activeMeta = activeLab
    ? (LABS.find((lab) => lab.id === activeLab) ?? null)
    : null;

  return (
    <div ref={rootRef} className="scroll-mt-24">
      <AnimatePresence mode="wait" initial={false}>
        {activeMeta ? (
          <motion.section
            key={`lab-${activeMeta.id}`}
            initial={{ opacity: 0, y: 22, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.985 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            aria-label={activeMeta.name}
            data-active-lab={activeMeta.id}
          >
            <LabHeader
              meta={activeMeta}
              onExit={exitLab}
              headingRef={headingRef}
            />

            {activeMeta.id === "human" ? <HumanStaticLab /> : null}
            {activeMeta.id === "catcher" ? <StaticCatcherLab /> : null}
            {activeMeta.id === "field" ? <FieldExplorerLab /> : null}

            <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 sm:flex-row">
              <p className="text-center text-xs leading-relaxed text-slate-400 sm:text-left">
                Ingin mencoba eksperimen lain? Kembali ke hub untuk memilih
                laboratorium berikutnya.
              </p>
              <button
                type="button"
                onClick={exitLab}
                data-testid="lab-exit-bottom"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-bold text-slate-100 transition hover:border-cyan-300/40 hover:bg-cyan-400/10"
              >
                <ArrowLeft size={14} />
                Kembali ke Hub Lab
              </button>
            </div>
          </motion.section>
        ) : (
          <motion.div
            key="hub"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-cyan-300">
                  Pilih laboratorium
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                  Tiga lab, tiga cara memahami listrik statis.
                </h2>
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Sparkles size={13} className="text-amber-300" />
                Progres tersimpan otomatis di peramban ini.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              {LABS.map((lab, index) => (
                <LabCard
                  key={lab.id}
                  meta={lab}
                  summary={summarize(lab.id, progress)}
                  index={index}
                  onEnter={() => enterLab(lab.id)}
                />
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-[11.5px] leading-relaxed text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2">
                <Zap size={14} className="mt-0.5 shrink-0 text-cyan-300" />
                Setiap lab punya petunjuk langkah, kontrol interaktif, dan
                penjelasan ilmiah yang menyesuaikan pengamatanmu.
              </p>
              <p className="shrink-0 font-mono text-[10.5px] text-slate-500">
                3 lab · 1 peramban · tanpa login
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LabHeader({
  meta,
  onExit,
  headingRef,
}: {
  meta: LabMeta;
  onExit: () => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em]">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-slate-300 transition hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-cyan-100"
            aria-label="Kembali ke hub laboratorium"
          >
            <ArrowLeft size={12} />
            Hub Lab
          </button>
          <span className="font-mono text-slate-500">LAB {meta.number}</span>
          <span className="text-slate-600">/</span>
          <span style={{ color: meta.accent }}>{meta.short}</span>
        </div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-2 text-2xl font-extrabold leading-tight tracking-[-0.02em] text-white outline-none sm:text-[1.9rem]"
        >
          {meta.name}
        </h2>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">
          {meta.description}
        </p>
      </div>
      <button
        type="button"
        onClick={onExit}
        data-testid="lab-exit"
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-bold text-slate-100 transition hover:border-rose-300/40 hover:bg-rose-400/10 sm:self-auto"
      >
        <ArrowLeft size={14} />
        Keluar Lab
      </button>
    </div>
  );
}

const BADGE_TONES: Record<LabSummary["badgeTone"], string> = {
  done: "border-emerald-300/35 bg-emerald-400/15 text-emerald-200",
  started: "border-amber-300/35 bg-amber-400/15 text-amber-200",
  new: "border-white/15 bg-white/[0.06] text-slate-300",
};

function LabCard({
  meta,
  summary,
  index,
  onEnter,
}: {
  meta: LabMeta;
  summary: LabSummary;
  index: number;
  onEnter: () => void;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: 0.06 * index,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#080d24]/85 shadow-[0_30px_70px_-40px_rgba(2,6,23,0.95)] backdrop-blur transition-colors hover:border-white/20"
      data-testid={`lab-card-${meta.id}`}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />

      {/* Area ilustrasi */}
      <div
        className="relative h-52 overflow-hidden border-b border-white/10"
        style={{
          background: `radial-gradient(120% 95% at 50% 0%, ${meta.glow}, transparent 62%), linear-gradient(180deg, #0a1230, #050816)`,
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.16) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse at center, black, transparent 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black, transparent 78%)",
          }}
        />
        <LabIllustration id={meta.id} />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#050816]/75 px-2.5 py-1 font-mono text-[10px] font-extrabold tracking-[0.12em] text-slate-200 backdrop-blur">
          LAB {meta.number}
        </span>
        <span
          className={`absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold backdrop-blur ${BADGE_TONES[summary.badgeTone]}`}
          data-testid={`lab-status-${meta.id}`}
        >
          {summary.done ? (
            <CheckCircle2 size={11} />
          ) : summary.started ? (
            <Target size={11} />
          ) : (
            <Sparkles size={11} />
          )}
          {summary.badge}
        </span>
      </div>

      {/* Isi kartu */}
      <div className="flex flex-1 flex-col p-5">
        <p
          className="text-[10px] font-extrabold uppercase tracking-[0.18em]"
          style={{ color: meta.accent }}
        >
          {meta.short}
        </p>
        <h3 className="mt-1 text-[1.15rem] font-extrabold leading-tight tracking-tight text-white">
          {meta.name}
        </h3>
        <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">
          {meta.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {meta.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-slate-300"
            >
              {skill}
            </span>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold">
            <span
              className={
                summary.done
                  ? "text-emerald-300"
                  : summary.started
                    ? "text-amber-200"
                    : "text-slate-400"
              }
            >
              {summary.label}
            </span>
            <span className="font-mono text-slate-400">
              {summary.percent}%
            </span>
          </div>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-label={`Progres ${meta.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={summary.percent}
          >
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{
                width: `${summary.percent}%`,
                background: `linear-gradient(90deg, ${meta.accent}, #f8fafc)`,
              }}
            />
          </div>
          <p
            className="mt-2 text-[10.5px] leading-relaxed text-slate-400"
            data-testid={`lab-detail-${meta.id}`}
          >
            {summary.detail}
          </p>
        </div>

        <button
          type="button"
          onClick={onEnter}
          data-testid={`lab-enter-${meta.id}`}
          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold tracking-wide text-slate-950 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          style={{
            background: `linear-gradient(90deg, ${meta.accent}, #f0f9ff)`,
            boxShadow: `0 14px 30px -16px ${meta.accent}`,
          }}
        >
          MASUK LAB
          <ArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </button>

        {meta.id === "catcher" ? (
          <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-500">
            <Trophy size={11} className="text-amber-300/80" />
            Kumpulkan skor tertinggi di ketiga level
          </p>
        ) : null}
      </div>
    </motion.article>
  );
}
