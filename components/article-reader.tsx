"use client";

import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Presentation,
  Printer,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MarkdownMathRenderer } from "@/components/math/markdown-math-renderer";
import { MascotCharacter } from "@/components/mascot/mascot-character";
import { cn } from "@/lib/utils";

type ChapterLink = {
  title: string;
  slug: string;
  order_index: number;
};

export function ArticleReader({
  content,
  chapters,
  currentSlug,
  prev,
  next,
  children,
}: {
  content: string;
  chapters: ChapterLink[];
  currentSlug: string;
  prev: ChapterLink | null;
  next: ChapterLink | null;
  children?: ReactNode;
}) {
  const [focus, setFocus] = useState(false);
  const [scale, setScale] = useState(1);
  const [progress, setProgress] = useState(0);
  const requestedFullscreen = useRef(false);

  useEffect(() => {
    document.body.classList.toggle("focus-mode", focus);
    return () => document.body.classList.remove("focus-mode");
  }, [focus]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("reader-scale");
      if (stored) setScale(Math.min(1.35, Math.max(0.9, Number(stored))));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("reader-scale", String(scale));
    } catch {
      // ignore
    }
  }, [scale]);

  useEffect(() => {
    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const value = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      setProgress(Math.min(100, Math.max(0, value)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && requestedFullscreen.current) {
        requestedFullscreen.current = false;
        setFocus(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocus(false);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const toggleFocus = async () => {
    const nextFocus = !focus;
    setFocus(nextFocus);
    if (nextFocus) {
      requestedFullscreen.current = true;
      try {
        await document.documentElement.requestFullscreen?.();
      } catch {
        requestedFullscreen.current = false;
      }
    } else if (document.fullscreenElement) {
      requestedFullscreen.current = false;
      try {
        await document.exitFullscreen();
      } catch {
        // ignore
      }
    }
  };

  return (
    <>
      <div
        className="fixed left-0 top-0 z-[60] h-0.5 bg-gradient-to-r from-brand-600 via-brand-500 to-amber-400 transition-[width] duration-150"
        style={{ width: `${progress}%` }}
        aria-hidden
      />

      <div className="article-grid mx-auto grid w-full max-w-6xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12 lg:py-12">
        <article className="min-w-0">
          <div className="no-print reader-toolbar sticky top-[4.6rem] z-30 mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white/90 p-2 shadow-sm backdrop-blur">
            <button
              type="button"
              onClick={toggleFocus}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-lg px-3 text-[12px] font-bold transition",
                focus
                  ? "bg-brand-600 text-white shadow-sm hover:bg-brand-700"
                  : "bg-brand-50 text-brand-700 hover:bg-brand-100",
              )}
            >
              {focus ? <Minimize2 size={14} /> : <Presentation size={14} />}
              {focus ? "Keluar Fokus" : "Mode Fokus"}
            </button>

            <span className="hidden h-5 w-px bg-line sm:block" />

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setScale((value) => Math.max(0.9, Math.round((value - 0.1) * 100) / 100))
                }
                className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                aria-label="Perkecil ukuran teks"
                disabled={scale <= 0.9}
              >
                <Minus size={14} />
              </button>
              <span className="w-12 text-center font-mono text-[11px] font-bold text-slate-500">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setScale((value) => Math.min(1.35, Math.round((value + 0.1) * 100) / 100))
                }
                className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                aria-label="Perbesar ukuran teks"
                disabled={scale >= 1.35}
              >
                <Plus size={14} />
              </button>
            </div>

            <span className="hidden h-5 w-px bg-line sm:block" />

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3 text-[12px] font-bold text-slate-600 transition hover:bg-slate-50"
            >
              <Printer size={14} />
              <span className="hidden sm:inline">Cetak</span>
            </button>

            {focus ? (
              <button
                type="button"
                onClick={toggleFocus}
                className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3 text-[12px] font-bold text-slate-500 transition hover:bg-slate-50"
              >
                <ChevronLeft size={14} />
                Kembali
              </button>
            ) : (
              <span className="ml-auto hidden items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[10.5px] font-semibold text-slate-500 md:inline-flex">
                <Maximize2 size={11} />
                Layar penuh + teks besar
              </span>
            )}
          </div>

          {children}

          <div
            className="reader-text mt-8"
            style={{ ["--reader-font" as string]: `${1.0625 * scale}rem` }}
          >
            <MarkdownMathRenderer content={content} />
          </div>

          <div className="no-print mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
            {prev ? (
              <Link
                href={`/materi/${prev.slug}`}
                className="group rounded-xl border border-line bg-white p-4 transition hover:border-brand-200 hover:shadow-soft"
              >
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  <ArrowLeft size={12} />
                  Bab sebelumnya
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink transition group-hover:text-brand-700">
                  {prev.title}
                </p>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}
            {next ? (
              <Link
                href={`/materi/${next.slug}`}
                className="group rounded-xl border border-line bg-white p-4 text-right transition hover:border-brand-200 hover:shadow-soft"
              >
                <p className="flex items-center justify-end gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  Bab selanjutnya
                  <ArrowRight size={12} />
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink transition group-hover:text-brand-700">
                  {next.title}
                </p>
              </Link>
            ) : null}
          </div>
        </article>

        <aside className="article-aside self-start lg:sticky lg:top-24">
          <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
              Daftar bab
            </p>
            <ol className="mt-3 space-y-1">
              {chapters.map((chapter) => {
                const active = chapter.slug === currentSlug;
                return (
                  <li key={chapter.slug}>
                    <Link
                      href={`/materi/${chapter.slug}`}
                      className={cn(
                        "flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-semibold leading-snug transition",
                        active
                          ? "bg-brand-50 text-brand-700 ring-1 ring-brand-100"
                          : "text-slate-500 hover:bg-slate-50 hover:text-ink",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 font-mono text-[10px] font-bold",
                          active ? "text-brand-600" : "text-slate-300",
                        )}
                      >
                        {String(chapter.order_index).padStart(2, "0")}
                      </span>
                      {chapter.title}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-3 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
            <div className="flex items-start gap-2.5">
              <MascotCharacter size={48} mood="thinking" decorative />
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-700">
                  <Sparkles size={11} />
                  Tips Elektra
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-amber-950/75">
                  Coba jawab contoh soal dulu, baru buka kotak pembahasan.
                  Diskusikan langkahnya bersama siswa.
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/simulasi"
            className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-brand-700 p-4 text-white shadow-soft transition hover:bg-brand-800"
          >
            <span>
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-200">
                Praktikkan
              </span>
              <span className="mt-0.5 block text-[12.5px] font-bold leading-snug">
                Buka simulasi Listrik Statis
              </span>
            </span>
            <ArrowRight size={17} className="shrink-0" />
          </Link>
        </aside>
      </div>
    </>
  );
}
