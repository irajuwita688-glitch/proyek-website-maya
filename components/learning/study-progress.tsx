"use client";

import { CheckCircle2, Circle, RotateCcw, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "maya-progress-v1";
const EVENT_NAME = "maya-progress-change";

function readProgress(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .slice(0, 200);
  } catch {
    return [];
  }
}

function writeProgress(slugs: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  } catch {
    // Storage can be unavailable (private mode, quota). Progress simply
    // stays in memory for this page view.
  }
  window.dispatchEvent(new Event(EVENT_NAME));
}

/**
 * Tracks which chapters a visitor has marked as studied. The data lives in
 * the browser only (localStorage) and is shared across tabs/components via a
 * custom event.
 */
export function useCompletedSlugs() {
  const [completed, setCompleted] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setCompleted(readProgress());
      setReady(true);
    };
    sync();
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((slug: string) => {
    const current = readProgress();
    const next = current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [...current, slug];
    writeProgress(next);
  }, []);

  const clear = useCallback(() => {
    writeProgress([]);
  }, []);

  return { completed, ready, toggle, clear };
}

export function StudyProgressSummary({ slugs }: { slugs: string[] }) {
  const { completed, ready, clear } = useCompletedSlugs();
  const total = slugs.length;
  const done = ready
    ? slugs.filter((slug) => completed.includes(slug)).length
    : 0;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-ink">
          <Sparkles size={14} className="text-amber-500" />
          Progres belajarmu
        </p>
        <span className="font-mono text-[11px] font-bold text-brand-700">
          {done}/{total} bab
        </span>
      </div>

      <div
        className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label="Progres belajar materi"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-600 via-brand-500 to-amber-400 transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-2 flex items-start justify-between gap-3">
        <p className="text-[11px] leading-relaxed text-slate-500">
          {ready && total > 0 && done === total
            ? "Semua bab sudah ditandai selesai. Hebat, lanjutkan ke simulasi!"
            : "Tandai bab yang sudah kamu pelajari di bagian akhir materi. Progres tersimpan di perangkat ini."}
        </p>
        {ready && done > 0 ? (
          <button
            type="button"
            onClick={clear}
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-bold text-slate-400 transition hover:bg-slate-50 hover:text-brand-700"
          >
            <RotateCcw size={11} />
            Reset
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function ChapterReadBadge({ slug }: { slug: string }) {
  const { completed, ready } = useCompletedSlugs();
  if (!ready || !completed.includes(slug)) return null;

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-emerald-700 ring-1 ring-inset ring-emerald-100">
      <CheckCircle2 size={11} />
      Selesai
    </span>
  );
}

export function StudyCompleteToggle({ slug }: { slug: string }) {
  const { completed, ready, toggle } = useCompletedSlugs();
  const done = ready && completed.includes(slug);

  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => toggle(slug)}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[12px] font-bold transition",
        done
          ? "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
          : "border border-line bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700",
      )}
    >
      {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
      {done ? "Sudah dipelajari" : "Tandai sudah dipelajari"}
    </button>
  );
}
