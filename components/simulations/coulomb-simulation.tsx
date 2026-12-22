"use client";

import {
  ArrowLeftRight,
  Gauge,
  MousePointer2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Tex } from "@/components/math/tex";
import { MascotCharacter } from "@/components/mascot/mascot-character";
import { Badge } from "@/components/ui/badge";
import {
  drawArrow,
  drawCharge,
  drawDashedConnection,
  drawGrid,
  drawLabel,
  drawScaleBar,
} from "@/lib/canvas";
import {
  coulombForce,
  forceArrowLength,
  interactionLabel,
  type Point,
} from "@/lib/physics";
import {
  clamp,
  cn,
  formatNumber,
  formatSci,
  rangePercent,
} from "@/lib/utils";

const WORLD_W = 30;
const WORLD_H = 18;
const CHARGE_RADIUS_CM = 1.05;

type Preset = {
  label: string;
  q1: number;
  q2: number;
  p1: Point;
  p2: Point;
};

const PRESETS: Preset[] = [
  {
    label: "Dua muatan sejenis",
    q1: 6,
    q2: 6,
    p1: { x: 8, y: 9 },
    p2: { x: 22, y: 9 },
  },
  {
    label: "Tarik-menarik kuat",
    q1: 10,
    q2: -10,
    p1: { x: 9, y: 9 },
    p2: { x: 15, y: 9 },
  },
  {
    label: "Gaya lemah",
    q1: 2,
    q2: -2,
    p1: { x: 5, y: 9 },
    p2: { x: 25, y: 9 },
  },
  {
    label: "Dipol miring",
    q1: -6,
    q2: 6,
    p1: { x: 11, y: 12 },
    p2: { x: 20, y: 6 },
  },
];

const DEFAULTS = {
  q1: 6,
  q2: -8,
  p1: { x: 9, y: 9 },
  p2: { x: 21, y: 9 },
};

function texNumber(value: number, digits = 2) {
  return value.toFixed(digits).replace(".", "{,}");
}

export function CoulombSimulation() {
  const [q1, setQ1] = useState(DEFAULTS.q1);
  const [q2, setQ2] = useState(DEFAULTS.q2);
  const [p1, setP1] = useState<Point>(DEFAULTS.p1);
  const [p2, setP2] = useState<Point>(DEFAULTS.p2);
  const [dragging, setDragging] = useState<"q1" | "q2" | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const distanceCm = useMemo(
    () => Math.max(0.2, Math.hypot(p2.x - p1.x, p2.y - p1.y)),
    [p1, p2],
  );
  const force = useMemo(
    () => coulombForce(q1, q2, distanceCm),
    [q1, q2, distanceCm],
  );
  const attraction = q1 * q2 < 0;
  const relation = interactionLabel(q1, q2);

  // Farthest point q2 can reach from q1 along the current q1→q2 direction
  // without leaving the canvas bounds.
  const sliderMax = useMemo(() => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const length = Math.hypot(dx, dy);
    const ux = length > 0.001 ? dx / length : 1;
    const uy = length > 0.001 ? dy / length : 0;
    const minX = 1.4;
    const maxX = WORLD_W - 1.4;
    const minY = 1.4;
    const maxY = WORLD_H - 1.4;
    let reach = Number.POSITIVE_INFINITY;
    if (ux > 1e-6) reach = Math.min(reach, (maxX - p1.x) / ux);
    else if (ux < -1e-6) reach = Math.min(reach, (minX - p1.x) / ux);
    if (uy > 1e-6) reach = Math.min(reach, (maxY - p1.y) / uy);
    else if (uy < -1e-6) reach = Math.min(reach, (minY - p1.y) / uy);
    if (!Number.isFinite(reach)) return 1;
    return Math.max(1, Math.ceil(reach * 2) / 2);
  }, [p1, p2]);
  const sliderValue = Math.min(distanceCm, sliderMax);

  useEffect(() => {
    const element = wrapRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) setSize({ width: rect.width, height: rect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width === 0 || size.height === 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(size.width * dpr);
    canvas.height = Math.floor(size.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);

    const scale = size.width / WORLD_W;
    const toPx = (point: Point) => ({ x: point.x * scale, y: point.y * scale });

    drawGrid(ctx, size.width, size.height, 2 * scale);

    const a = toPx(p1);
    const b = toPx(p2);
    const radius = CHARGE_RADIUS_CM * scale;
    const magnitude = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const ux = (b.x - a.x) / magnitude;
    const uy = (b.y - a.y) / magnitude;

    drawDashedConnection(
      ctx,
      a,
      b,
      `r = ${formatNumber(distanceCm, 1)} cm`,
    );

    if (force > 0) {
      const length = forceArrowLength(force);
      const directionOnQ2 = attraction ? -1 : 1;
      const startQ2 = {
        x: b.x + ux * directionOnQ2 * (radius + 5),
        y: b.y + uy * directionOnQ2 * (radius + 5),
      };
      const endQ2 = {
        x: startQ2.x + ux * directionOnQ2 * length,
        y: startQ2.y + uy * directionOnQ2 * length,
      };
      drawArrow(ctx, startQ2, endQ2, {
        color: "#dc2626",
        width: 3.5,
        headLength: 13,
      });
      drawLabel(ctx, "F₂₁", endQ2.x, endQ2.y - 16, {
        font: "700 11.5px ui-sans-serif, system-ui, sans-serif",
        color: "#b91c1c",
      });

      const startQ1 = {
        x: a.x - ux * directionOnQ2 * (radius + 5),
        y: a.y - uy * directionOnQ2 * (radius + 5),
      };
      const endQ1 = {
        x: startQ1.x - ux * directionOnQ2 * length,
        y: startQ1.y - uy * directionOnQ2 * length,
      };
      drawArrow(ctx, startQ1, endQ1, {
        color: "#ea580c",
        width: 3.5,
        headLength: 13,
      });
      drawLabel(ctx, "F₁₂", endQ1.x, endQ1.y - 16, {
        font: "700 11.5px ui-sans-serif, system-ui, sans-serif",
        color: "#c2410c",
      });
    }

    drawCharge(ctx, a.x, a.y, q1, radius, {
      selected: dragging === "q1",
      label: `${q1 > 0 ? "+" : ""}${formatNumber(q1, 1)} µC`,
    });
    drawCharge(ctx, b.x, b.y, q2, radius, {
      selected: dragging === "q2",
      label: `${q2 > 0 ? "+" : ""}${formatNumber(q2, 1)} µC`,
    });

    drawLabel(ctx, "q₁", a.x, a.y - radius - 17, {
      font: "700 12px ui-sans-serif, system-ui, sans-serif",
      color: "#7f1d1d",
    });
    drawLabel(ctx, "q₂", b.x, b.y - radius - 17, {
      font: "700 12px ui-sans-serif, system-ui, sans-serif",
      color: "#1e3a8a",
    });

    const barLength = scale * 5;
    drawScaleBar(
      ctx,
      size.width - barLength - 22,
      size.height - 16,
      barLength,
      "5 cm",
    );
  }, [q1, q2, p1, p2, distanceCm, force, attraction, dragging, size]);

  const updateDistance = (nextDistance: number) => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const length = Math.hypot(dx, dy);
    const ux = length > 0.001 ? dx / length : 1;
    const uy = length > 0.001 ? dy / length : 0;
    const next = {
      x: clamp(p1.x + ux * nextDistance, 1.4, WORLD_W - 1.4),
      y: clamp(p1.y + uy * nextDistance, 1.4, WORLD_H - 1.4),
    };
    setP2(next);
  };

  const pointerToWorld = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * WORLD_W,
      y: ((event.clientY - rect.top) / rect.height) * WORLD_H,
    };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const point = pointerToWorld(event);
    const d1 = Math.hypot(point.x - p1.x, point.y - p1.y);
    const d2 = Math.hypot(point.x - p2.x, point.y - p2.y);
    const threshold = 2.6;
    if (d1 <= threshold && d1 <= d2) {
      setDragging("q1");
      event.currentTarget.setPointerCapture(event.pointerId);
    } else if (d2 <= threshold) {
      setDragging("q2");
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return;
    const point = pointerToWorld(event);
    const next = {
      x: clamp(point.x, 1.4, WORLD_W - 1.4),
      y: clamp(point.y, 1.4, WORLD_H - 1.4),
    };
    if (dragging === "q1") setP1(next);
    else setP2(next);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    setDragging(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const applyPreset = (preset: Preset) => {
    setQ1(preset.q1);
    setQ2(preset.q2);
    setP1(preset.p1);
    setP2(preset.p2);
  };

  const reset = () => {
    setQ1(DEFAULTS.q1);
    setQ2(DEFAULTS.q2);
    setP1(DEFAULTS.p1);
    setP2(DEFAULTS.p2);
  };

  const comment =
    q1 === 0 || q2 === 0
      ? "Salah satu muatan bernilai nol, jadi tidak ada gaya listrik yang bekerja. Coba beri muatan lagi!"
      : attraction
        ? "Lihat! Muatannya berbeda jenis, jadi kedua panah mengarah saling mendekat. Itu gaya tarik-menarik."
        : "Kedua muatan bertanda sama. Perhatikan kedua panah: keduanya menjauh. Itu gaya tolak-menolak.";

  const forceEquation = String.raw`\begin{aligned}
F &= k\,\frac{|q_1 q_2|}{r^2} \\
&= (8{,}99 \times 10^9)\,\frac{(${texNumber(Math.abs(q1), 1)} \times 10^{-6})(${texNumber(Math.abs(q2), 1)} \times 10^{-6})}{(${texNumber(distanceCm / 100, 3)})^2} \\
&\approx ${texNumber(force, force < 0.01 && force > 0 ? 4 : 2)}\ \text{N}
\end{aligned}`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0 space-y-4">
        <div
          ref={wrapRef}
          className="relative aspect-[5/3] w-full overflow-hidden rounded-2xl border border-line bg-white shadow-soft"
        >
          <canvas
            ref={canvasRef}
            className="sim-canvas absolute inset-0 h-full w-full"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            role="img"
            aria-label={`Simulasi Hukum Coulomb: muatan q1 ${formatNumber(q1, 1)} mikro coulomb dan q2 ${formatNumber(q2, 1)} mikro coulomb berjarak ${formatNumber(distanceCm, 1)} sentimeter. Gaya ${formatSci(force)} newton, ${relation}.`}
          />

          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
            <Badge variant={attraction ? "brand" : "red"}>
              <ArrowLeftRight size={12} />
              {relation}
            </Badge>
            <span className="rounded-full border border-line bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-600 shadow-sm backdrop-blur">
              r = {formatNumber(distanceCm, 1)} cm
            </span>
          </div>

          <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-line bg-white/90 px-2.5 py-1 text-[10.5px] font-semibold text-slate-500 shadow-sm backdrop-blur">
            <MousePointer2 size={12} />
            Geser muatan di kanvas
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-lg border border-line bg-white px-3 py-1.5 text-[11.5px] font-bold text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11.5px] font-bold text-slate-500 transition hover:bg-slate-100"
          >
            <RotateCcw size={12} />
            Reset
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                Besar gaya Coulomb
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-[2rem] font-bold leading-none tracking-tight text-ink">
                  {formatSci(force, force < 0.01 && force > 0 ? 3 : 2)}
                </span>
                <span className="text-sm font-bold text-muted">N</span>
              </div>
              <p className="mt-1 text-xs text-muted">
                ≈ {formatNumber(force * 1000, force < 0.01 ? 4 : 2)} mN · jarak{" "}
                {formatNumber(distanceCm, 1)} cm
              </p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <Gauge size={19} />
            </span>
          </div>

          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5">
            <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Langkah perhitungan
            </p>
            <div className="scrollbar-slim overflow-x-auto py-1 text-[0.82rem]">
              <Tex block>{forceEquation}</Tex>
            </div>
          </div>

          <div className="mt-3 space-y-3">
            <ChargeControl
              label="Muatan q₁"
              value={q1}
              onChange={setQ1}
              tone="red"
            />
            <ChargeControl
              label="Muatan q₂"
              value={q2}
              onChange={setQ2}
              tone="blue"
            />
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="jarak-muatan"
                  className="text-[13px] font-bold text-ink"
                >
                  Jarak r
                </label>
                <span className="font-mono text-xs font-bold text-brand-700">
                  {formatNumber(distanceCm, 1)} cm
                </span>
              </div>
              <input
                id="jarak-muatan"
                type="range"
                min={1}
                max={sliderMax}
                step={0.5}
                value={sliderValue}
                onChange={(event) => updateDistance(Number(event.target.value))}
                className="range-slider"
                style={
                  {
                    "--range-accent": "#2563eb",
                    "--range-fill": `${rangePercent(sliderValue, 1, sliderMax)}%`,
                  } as CSSProperties
                }
              />
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                Menggeser slider memindahkan q₂ pada arah yang sedang aktif.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0">
              <MascotCharacter size={58} mood="happy" decorative />
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-amber-700">
                <Sparkles size={12} />
                Kata Elektra
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-amber-950/80">
                {comment}
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-semibold text-amber-900/70">
            <div className="rounded-lg bg-white/70 px-2.5 py-2">
              Jika r diperkecil → F membesar
            </div>
            <div className="rounded-lg bg-white/70 px-2.5 py-2">
              Jika |q| diperbesar → F membesar
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChargeControl({
  label,
  value,
  onChange,
  tone,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  tone: "red" | "blue";
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-[13px] font-bold text-ink" htmlFor={`charge-${tone}`}>
          {label}
        </label>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 font-mono text-[11px] font-bold",
            tone === "red"
              ? "bg-red-50 text-red-700"
              : "bg-brand-50 text-brand-700",
          )}
        >
          {value > 0 ? "+" : ""}
          {formatNumber(value, 1)} µC
        </span>
      </div>
      <input
        id={`charge-${tone}`}
        type="range"
        min={-10}
        max={10}
        step={0.5}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="range-slider"
        style={
          {
            "--range-accent": tone === "red" ? "#ef4444" : "#2563eb",
          } as CSSProperties
        }
      />
      <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
        <span>−10</span>
        <span>0</span>
        <span>+10</span>
      </div>
    </div>
  );
}
