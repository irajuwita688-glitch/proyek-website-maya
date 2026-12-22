"use client";

import {
  Compass,
  Crosshair,
  Eye,
  EyeOff,
  MousePointerClick,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  useDeferredValue,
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
  drawCharge,
  drawFieldLine,
  drawGrid,
  drawLabel,
  drawScaleBar,
  drawVector,
} from "@/lib/canvas";
import {
  buildFieldLines,
  electricField,
  electricPotential,
  formatCharge,
  type Charge,
  type Point,
} from "@/lib/physics";
import { clamp, cn, formatSci } from "@/lib/utils";

const WORLD_W = 30;
const WORLD_H = 18;
const CHARGE_RADIUS_CM = 0.92;

type PresetCharge = { q: number; x: number; y: number };
type Preset = {
  label: string;
  description: string;
  charges: PresetCharge[];
  sensor: Point;
};

const PRESETS: Preset[] = [
  {
    label: "Dipol listrik",
    description: "Muatan positif dan negatif berdekatan.",
    charges: [
      { q: 8, x: 10, y: 9 },
      { q: -8, x: 20, y: 9 },
    ],
    sensor: { x: 15, y: 9 },
  },
  {
    label: "Dua muatan sejenis",
    description: "Medan saling melemahkan di tengah.",
    charges: [
      { q: 8, x: 9, y: 9 },
      { q: 8, x: 21, y: 9 },
    ],
    sensor: { x: 15, y: 9 },
  },
  {
    label: "Muatan uji nol",
    description: "Titik di tengah dua muatan identik.",
    charges: [
      { q: 6, x: 8, y: 9 },
      { q: 6, x: 22, y: 9 },
    ],
    sensor: { x: 15, y: 9 },
  },
  {
    label: "Tiga muatan",
    description: "Satu positif di atas, dua negatif di bawah.",
    charges: [
      { q: 8, x: 15, y: 4.5 },
      { q: -6, x: 8.5, y: 13 },
      { q: -6, x: 21.5, y: 13 },
    ],
    sensor: { x: 15, y: 10.5 },
  },
];

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `charge-${Math.random().toString(36).slice(2)}`;
}

function toCharges(preset: Preset): Charge[] {
  return preset.charges.map((charge) => ({
    id: makeId(),
    q: charge.q,
    x: charge.x,
    y: charge.y,
  }));
}

function directionText(angle: number) {
  const degrees = ((angle * 180) / Math.PI + 360) % 360;
  if (degrees < 22.5 || degrees >= 337.5) return "ke kanan";
  if (degrees < 67.5) return "ke kanan atas";
  if (degrees < 112.5) return "ke atas";
  if (degrees < 157.5) return "ke kiri atas";
  if (degrees < 202.5) return "ke kiri";
  if (degrees < 247.5) return "ke kiri bawah";
  if (degrees < 292.5) return "ke bawah";
  return "ke kanan bawah";
}

function texSci(value: number, digits = 2) {
  if (!Number.isFinite(value) || Math.abs(value) < 1e-12) return "0";
  const exponent = Math.floor(Math.log10(Math.abs(value)));
  if (exponent >= -2 && exponent <= 3) {
    return value.toFixed(digits).replace(".", "{,}");
  }
  const mantissa = value / 10 ** exponent;
  return `${mantissa.toFixed(digits).replace(".", "{,}")} \\times 10^{${exponent}}`;
}

export function ElectricFieldSimulation() {
  const initial = PRESETS[0];
  const [charges, setCharges] = useState<Charge[]>(() => toCharges(initial));
  const [sensor, setSensor] = useState<Point>(initial.sensor);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showLines, setShowLines] = useState(true);
  const [dragging, setDragging] = useState<
    { type: "charge"; id: string } | { type: "sensor" } | null
  >(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const field = useMemo(() => electricField(sensor, charges), [sensor, charges]);
  const potential = useMemo(
    () => electricPotential(sensor, charges),
    [sensor, charges],
  );
  // Field-line tracing is the most expensive part of the render loop. Let
  // React defer it while charges are being dragged so the canvas stays
  // responsive on phones.
  const deferredCharges = useDeferredValue(charges);
  const lines = useMemo(
    () =>
      buildFieldLines(deferredCharges, { width: WORLD_W, height: WORLD_H }, 0.85),
    [deferredCharges],
  );
  const netCharge = charges.reduce((total, charge) => total + charge.q, 0);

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

    if (showLines) {
      for (const line of lines) {
        const points = line.points.map(toPx);
        drawFieldLine(ctx, points, line.forward, "rgba(51,65,85,0.42)");
      }
    }

    for (const charge of charges) {
      const point = toPx(charge);
      drawCharge(
        ctx,
        point.x,
        point.y,
        charge.q,
        CHARGE_RADIUS_CM * scale,
        {
          selected: selectedId === charge.id,
          showLabel: charges.length <= 3,
          label: formatCharge(charge.q),
        },
      );
    }

    const sensorPx = toPx(sensor);
    const sensorRadius = 0.62 * scale;

    ctx.save();
    ctx.strokeStyle = "#0d9488";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sensorPx.x, sensorPx.y, sensorRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(13,148,136,0.16)";
    ctx.fill();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = "rgba(13,148,136,0.6)";
    ctx.beginPath();
    ctx.arc(sensorPx.x, sensorPx.y, sensorRadius + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(sensorPx.x - 5, sensorPx.y);
    ctx.lineTo(sensorPx.x + 5, sensorPx.y);
    ctx.moveTo(sensorPx.x, sensorPx.y - 5);
    ctx.lineTo(sensorPx.x, sensorPx.y + 5);
    ctx.stroke();
    ctx.restore();

    if (field.magnitude > 0.01) {
      drawVector(
        ctx,
        sensorPx,
        {
          x: Math.cos(field.angle) * 86,
          y: Math.sin(field.angle) * 86,
        },
        "#0f766e",
      );
      const labelX = clamp(sensorPx.x, 96, size.width - 96);
      const labelY = clamp(sensorPx.y - 34, 22, size.height - 22);
      drawLabel(
        ctx,
        `E = ${formatSci(field.magnitude, 2)} N/C`,
        labelX,
        labelY,
        {
          color: "#115e59",
          background: "rgba(240,253,250,0.95)",
          font: "700 11.5px ui-sans-serif, system-ui, sans-serif",
        },
      );
    } else {
      drawLabel(ctx, "E = 0 N/C", sensorPx.x, sensorPx.y - 30, {
        color: "#115e59",
        background: "rgba(240,253,250,0.95)",
        font: "700 11.5px ui-sans-serif, system-ui, sans-serif",
      });
    }

    const barLength = scale * 5;
    drawScaleBar(
      ctx,
      size.width - barLength - 22,
      size.height - 16,
      barLength,
      "5 cm",
    );
  }, [charges, sensor, field, showLines, selectedId, lines, size]);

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
    const sensorDistance = Math.hypot(point.x - sensor.x, point.y - sensor.y);

    if (sensorDistance <= 1.8) {
      setDragging({ type: "sensor" });
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }

    let closest: Charge | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;
    for (const charge of charges) {
      const distance = Math.hypot(point.x - charge.x, point.y - charge.y);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = charge;
      }
    }

    if (closest && closestDistance <= 2.1) {
      setSelectedId(closest.id);
      setDragging({ type: "charge", id: closest.id });
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }

    setSensor({
      x: clamp(point.x, 0.8, WORLD_W - 0.8),
      y: clamp(point.y, 0.8, WORLD_H - 0.8),
    });
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return;
    const point = pointerToWorld(event);
    const next = {
      x: clamp(point.x, 0.8, WORLD_W - 0.8),
      y: clamp(point.y, 0.8, WORLD_H - 0.8),
    };
    if (dragging.type === "sensor") {
      setSensor(next);
    } else {
      setCharges((current) =>
        current.map((charge) =>
          charge.id === dragging.id ? { ...charge, ...next } : charge,
        ),
      );
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    setDragging(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const applyPreset = (preset: Preset) => {
    setCharges(toCharges(preset));
    setSensor(preset.sensor);
    setSelectedId(null);
  };

  const addCharge = () => {
    if (charges.length >= 4) return;
    const slots = [
      { x: 15, y: 5 },
      { x: 15, y: 13 },
      { x: 5.5, y: 5.5 },
      { x: 24.5, y: 12.5 },
    ];
    const free =
      slots.find(
        (slot) =>
          !charges.some(
            (charge) => Math.hypot(charge.x - slot.x, charge.y - slot.y) < 3,
          ),
      ) ?? { x: 15, y: 5 };
    const next: Charge = { id: makeId(), q: 6, ...free };
    setCharges((current) => [...current, next]);
    setSelectedId(next.id);
  };

  const removeCharge = (id: string) => {
    setCharges((current) => current.filter((charge) => charge.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const updateCharge = (id: string, q: number) => {
    setCharges((current) =>
      current.map((charge) => (charge.id === id ? { ...charge, q } : charge)),
    );
  };

  const reset = () => {
    applyPreset(PRESETS[0]);
    setShowLines(true);
  };

  const nearCharge = charges.some(
    (charge) => Math.hypot(charge.x - sensor.x, charge.y - sensor.y) < 1.6,
  );

  const comment = nearCharge
    ? "Sensor terlalu dekat dengan muatan, sehingga kuat medan melonjak. Geser sensor sedikit menjauh untuk membaca nilai yang lebih stabil."
    : field.magnitude < 1
      ? "Di titik ini medan listrik hampir nol karena kontribusi tiap muatan saling meniadakan. Inilah titik netral!"
      : field.magnitude > 5e6
        ? "Medan di sini sangat kuat. Perhatikan garis medan yang rapat: kerapatan garis menunjukkan kekuatan medan."
        : "Arah panah menunjukkan arah medan di posisi sensor. Garis medan keluar dari muatan positif dan masuk ke muatan negatif.";

  const equation = String.raw`\vec{E} = (${texSci(field.ex)})\,\hat{i} + (${texSci(field.ey)})\,\hat{j}\ \text{N/C}`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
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
            aria-label={`Simulasi medan listrik dengan ${charges.length} muatan. Kuat medan di sensor ${formatSci(field.magnitude)} newton per coulomb, arah ${directionText(field.angle)}.`}
          />

          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
            <Badge variant="slate">{charges.length} muatan</Badge>
            <span className="rounded-full border border-line bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-600 shadow-sm backdrop-blur">
              Σq = {formatCharge(netCharge)}
            </span>
          </div>

          <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-line bg-white/90 px-2.5 py-1 text-[10.5px] font-semibold text-slate-500 shadow-sm backdrop-blur">
            <MousePointerClick size={12} />
            Klik kanvas untuk memindahkan sensor
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              title={preset.description}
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
          <button
            type="button"
            onClick={() => setShowLines((value) => !value)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11.5px] font-bold text-slate-600 transition hover:text-brand-700"
          >
            {showLines ? <Eye size={12} /> : <EyeOff size={12} />}
            {showLines ? "Sembunyikan garis" : "Tampilkan garis"}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                Sensor medan
              </p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-[1.65rem] font-bold leading-none tracking-tight text-ink">
                  {formatSci(field.magnitude, 2)}
                </span>
                <span className="text-xs font-bold text-muted">N/C</span>
              </div>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-50 text-teal-700">
              <Compass size={18} />
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg bg-slate-50 px-2.5 py-2">
              <p className="font-semibold text-slate-400">Arah</p>
              <p className="mt-0.5 font-bold capitalize text-slate-700">
                {field.magnitude > 0.01 ? directionText(field.angle) : "netral"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 px-2.5 py-2">
              <p className="font-semibold text-slate-400">Potensial V</p>
              <p className="mt-0.5 font-bold text-slate-700">
                {formatSci(potential, 2)} V
              </p>
            </div>
          </div>

          <div className="scrollbar-slim mt-3 overflow-x-auto rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
            <div className="py-1 text-[0.78rem]">
              <Tex block>{equation}</Tex>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Ex = {formatSci(field.ex, 2)} N/C</span>
            <span>Ey = {formatSci(field.ey, 2)} N/C</span>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Atur muatan
            </p>
            <button
              type="button"
              onClick={addCharge}
              disabled={charges.length >= 4}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-1 text-[10.5px] font-bold text-brand-700 transition hover:bg-brand-100 disabled:opacity-40"
            >
              <Plus size={11} />
              Tambah
            </button>
          </div>

          <div className="space-y-2">
            {charges.map((charge, index) => {
              const selected = selectedId === charge.id;
              return (
                <div
                  key={charge.id}
                  className={cn(
                    "rounded-xl border transition",
                    selected
                      ? "border-brand-300 bg-brand-50/40"
                      : "border-line bg-white hover:border-slate-300",
                  )}
                >
                  <div className="flex items-center gap-2 px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedId(selected ? null : charge.id)
                      }
                      className="flex flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className={cn(
                          "grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold text-white",
                          charge.q > 0
                            ? "bg-red-500"
                            : charge.q < 0
                              ? "bg-brand-600"
                              : "bg-slate-400",
                        )}
                      >
                        {charge.q > 0 ? "+" : charge.q < 0 ? "−" : "0"}
                      </span>
                      <span className="text-xs font-bold text-ink">
                        q{index + 1}
                      </span>
                      <span className="ml-auto rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                        {formatCharge(charge.q)}
                      </span>
                    </button>
                    {charges.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeCharge(charge.id)}
                        className="rounded-md p-1 text-slate-300 transition hover:bg-red-50 hover:text-red-600"
                        aria-label={`Hapus muatan q${index + 1}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    ) : null}
                  </div>

                  {selected ? (
                    <div className="border-t border-brand-100 px-3 py-2.5">
                      <input
                        type="range"
                        min={-10}
                        max={10}
                        step={0.5}
                        value={charge.q}
                        onChange={(event) =>
                          updateCharge(charge.id, Number(event.target.value))
                        }
                        className="range-slider"
                        style={
                          {
                            "--range-accent":
                              charge.q > 0
                                ? "#ef4444"
                                : charge.q < 0
                                  ? "#2563eb"
                                  : "#94a3b8",
                          } as CSSProperties
                        }
                        aria-label={`Ubah besar muatan q${index + 1}`}
                      />
                      <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
                        <span>−10 µC</span>
                        <span>0</span>
                        <span>+10 µC</span>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-muted">
            <Crosshair size={12} className="mt-0.5 shrink-0" />
            Klik muatan untuk mengubah besar muatannya atau menggesernya di
            kanvas. Tambahkan hingga 4 muatan.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0">
              <MascotCharacter size={54} mood="thinking" decorative />
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-amber-700">
                <Sparkles size={12} />
                Kata Elektra
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-amber-950/80">
                {comment}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
