export type LabId = "human" | "catcher" | "field";

export type HumanLabProgress = {
  runs: number;
  /** Persentase tertinggi rambut terangkat (0–1). */
  maxLift: number;
  /** Muatan tubuh terakhir dalam nC. */
  lastCharge: number;
};

export type CatcherLabProgress = {
  bestScore: number;
  clearedLevels: number[];
  lastLevel: number;
};

export type FieldLabProgress = {
  explorations: number;
  maxCharges: number;
  bestForce: number;
};

export type LabProgress = {
  human: HumanLabProgress | null;
  catcher: CatcherLabProgress | null;
  field: FieldLabProgress | null;
};

export const LAB_STORAGE_KEY = "maya-virtual-labs-v1";
export const LAB_PROGRESS_EVENT = "maya-lab-progress";

export function emptyLabProgress(): LabProgress {
  return { human: null, catcher: null, field: null };
}

export function isLabId(value: unknown): value is LabId {
  return value === "human" || value === "catcher" || value === "field";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asFiniteNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** Membersihkan data localStorage agar nilai rusak tidak merusak halaman. */
export function sanitizeLabProgress(raw: unknown): LabProgress {
  const clean = emptyLabProgress();
  if (!isRecord(raw)) return clean;

  if (isRecord(raw.human)) {
    clean.human = {
      runs: Math.max(0, Math.round(asFiniteNumber(raw.human.runs))),
      maxLift: Math.min(1, Math.max(0, asFiniteNumber(raw.human.maxLift))),
      lastCharge: Math.max(0, asFiniteNumber(raw.human.lastCharge)),
    };
  }

  if (isRecord(raw.catcher)) {
    const levels = Array.isArray(raw.catcher.clearedLevels)
      ? Array.from(
          new Set(
            raw.catcher.clearedLevels.filter(
              (level): level is number =>
                typeof level === "number" &&
                Number.isInteger(level) &&
                level >= 1 &&
                level <= 3,
            ),
          ),
        )
      : [];
    clean.catcher = {
      bestScore: Math.max(0, Math.round(asFiniteNumber(raw.catcher.bestScore))),
      clearedLevels: levels,
      lastLevel: Math.min(3, Math.max(1, Math.round(asFiniteNumber(raw.catcher.lastLevel, 1)))),
    };
  }

  if (isRecord(raw.field)) {
    clean.field = {
      explorations: Math.max(0, Math.round(asFiniteNumber(raw.field.explorations))),
      maxCharges: Math.min(6, Math.max(0, Math.round(asFiniteNumber(raw.field.maxCharges)))),
      bestForce: Math.max(0, asFiniteNumber(raw.field.bestForce)),
    };
  }

  return clean;
}

export function readLabProgress(): LabProgress {
  if (typeof window === "undefined") return emptyLabProgress();
  try {
    const raw = window.localStorage.getItem(LAB_STORAGE_KEY);
    if (!raw) return emptyLabProgress();
    return sanitizeLabProgress(JSON.parse(raw));
  } catch {
    return emptyLabProgress();
  }
}

function writeLabProgress(next: LabProgress) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAB_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Penyimpanan bisa diblokir (mode privat); laboratorium tetap berfungsi.
  }
  window.dispatchEvent(
    new CustomEvent<LabProgress>(LAB_PROGRESS_EVENT, { detail: next }),
  );
}

/**
 * Memperbarui progres satu laboratorium dan menyiarkan perubahan agar kartu
 * di hub ikut segar. Mengembalikan progres terbaru.
 */
export function updateLabProgress<K extends LabId>(
  id: K,
  updater: (current: LabProgress[K]) => LabProgress[K],
): LabProgress {
  const current = readLabProgress();
  const next: LabProgress = { ...current, [id]: updater(current[id]) };
  writeLabProgress(next);
  return next;
}

export function countClearedLevels(progress: CatcherLabProgress | null) {
  return progress ? new Set(progress.clearedLevels).size : 0;
}
