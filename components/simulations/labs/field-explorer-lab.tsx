"use client";

import {
  Compass,
  Crosshair,
  Grip,
  Minus,
  Orbit,
  Plus,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { updateLabProgress } from "@/lib/labs";
import {
  buildFieldLines,
  electricField,
  electricForceOn,
  electricPotential,
  formatCharge,
  interactionLabel,
  meanPairDistance,
  type Charge,
  type Point,
} from "@/lib/physics";
import {
  clampCamera,
  createProjector,
  DEFAULT_CAMERA,
  type Projector,
} from "@/lib/projection3d";
import { clamp, formatSci } from "@/lib/utils";
import {
  chargeScreenInfo,
  drawFieldScene,
  formatMicro,
  HALF_W,
  HALF_Z,
  WORLD_H,
  WORLD_W,
  type ChargeScreen,
  type Ripple,
} from "./field-render";
import { LabInstructions, ScienceSection, type LabStep } from "./lab-kit";

const MAX_CHARGES = 6;
const MAX_Q = 10;
const FIELD_STEP = 0.24;
const FIELD_MAX_STEPS = 250;

const STEPS: LabStep[] = [
  {
    icon: Plus,
    title: "Tambah atau pilih muatan",
    text: "Tambahkan muatan positif atau negatif hingga 6 buah, lalu ketuk salah satu untuk mengaturnya.",
  },
  {
    icon: Grip,
    title: "Seret & atur jarak",
    text: "Geser bola muatan di lantai hologram. Gunakan slider rentang jarak dan nilai q untuk mengubah situasi.",
  },
  {
    icon: Crosshair,
    title: "Amati medan & gaya",
    text: "Klik lantai untuk memindahkan sensor. Garis medan, vektor gaya, dan nilai E berubah seketika.",
  },
];

type DragState =
  | {
      kind: "charge";
      id: string;
      offsetX: number;
      offsetZ: number;
      moved: boolean;
      lastRipple: number;
    }
  | { kind: "sensor"; offsetX: number; offsetZ: number }
  | {
      kind: "camera";
      startX: number;
      startY: number;
      yaw: number;
      pitch: number;
      moved: boolean;
    }
  | null;

function initialCharges(): Charge[] {
  return [
    { id: "q1", x: 11, y: 11, q: 6 },
    { id: "q2", x: 25, y: 11, q: -6 },
  ];
}

const INITIAL_SENSOR: Point = { x: 18, y: 5 };

function fmtCm(value: number) {
  return value.toFixed(1).replace(".", ",");
}

export function FieldExplorerLab() {
  const [charges, setCharges] = useState<Charge[]>(initialCharges);
  const [selectedId, setSelectedId] = useState<string | null>("q1");
  const [sensor, setSensor] = useState<Point>(INITIAL_SENSOR);
  const [spacing, setSpacing] = useState(100);
  const [showLines, setShowLines] = useState(true);
  const [showForces, setShowForces] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraRef = useRef({ ...DEFAULT_CAMERA });
  const dragRef = useRef<DragState>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const flashRef = useRef<{ id: string; until: number } | null>(null);
  const timeRef = useRef(0);
  const nextIdRef = useRef(3);
  const statsRef = useRef({ maxCharges: 2, bestForce: 0 });

  const lines = useMemo(
    () =>
      buildFieldLines(charges, { width: WORLD_W, height: WORLD_H }, 1.15, {
        maxLinesPerCharge: 13,
        minLinesPerCharge: 6,
        seedRadius: 1.05,
        captureRadius: 0.58,
        stepCm: FIELD_STEP,
        maxSteps: FIELD_MAX_STEPS,
        phase: 0.18,
      }),
    [charges],
  );

  const chargesRef = useRef(charges);
  chargesRef.current = charges;
  const sensorRef = useRef(sensor);
  sensorRef.current = sensor;
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const flagsRef = useRef({ showLines, showForces });
  flagsRef.current = { showLines, showForces };
  const autoOrbitRef = useRef(autoOrbit);
  autoOrbitRef.current = autoOrbit;

  const selected = charges.find((charge) => charge.id === selectedId) ?? null;
  const field = useMemo(() => electricField(sensor, charges), [sensor, charges]);
  const potential = useMemo(
    () => electricPotential(sensor, charges),
    [sensor, charges],
  );
  const selectedForce = useMemo(
    () => (selected ? electricForceOn(selected, charges) : null),
    [selected, charges],
  );
  const meanDistance = useMemo(() => meanPairDistance(charges), [charges]);
  const posCount = charges.filter((charge) => charge.q > 0).length;
  const negCount = charges.length - posCount;
  const netQ = charges.reduce((total, charge) => total + charge.q, 0);

  const nearestPair = useMemo(() => {
    let best: { a: Charge; b: Charge; d: number } | null = null;
    for (let i = 0; i < charges.length; i += 1) {
      for (let j = i + 1; j < charges.length; j += 1) {
        const d = Math.hypot(
          charges[i].x - charges[j].x,
          charges[i].y - charges[j].y,
        );
        if (!best || d < best.d) best = { a: charges[i], b: charges[j], d };
      }
    }
    return best;
  }, [charges]);

  const spawnRipple = (x: number, y: number, color: string) => {
    ripplesRef.current.push({ x, y, start: timeRef.current, color });
    if (ripplesRef.current.length > 18) ripplesRef.current.shift();
  };

  /* ---------------------------------------------------------------- */
  /*  Loop animasi                                                     */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let cssW = 1;
    let cssH = 1;
    let dpr = 1;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);

    const frame = (now: number) => {
      const time = now / 1000;
      timeRef.current = time;

      if (autoOrbitRef.current && dragRef.current?.kind !== "camera") {
        const base = cameraRef.current;
        cameraRef.current = clampCamera({
          yaw: DEFAULT_CAMERA.yaw + Math.sin(time * 0.42) * 0.3,
          pitch: clamp(
            base.pitch + (DEFAULT_CAMERA.pitch - base.pitch) * 0.02,
            0.4,
            0.85,
          ),
        });
      }

      const chargesNow = chargesRef.current;
      if (chargesNow.length > statsRef.current.maxCharges) {
        statsRef.current.maxCharges = chargesNow.length;
      }
      for (const charge of chargesNow) {
        const force = electricForceOn(charge, chargesNow).magnitude;
        if (force > statsRef.current.bestForce) {
          statsRef.current.bestForce = force;
        }
      }

      const flash = flashRef.current;
      if (flash && time > flash.until) flashRef.current = null;
      const drag = dragRef.current;
      const activeId =
        drag?.kind === "charge" ? drag.id : (flashRef.current?.id ?? null);
      if (ripplesRef.current.length > 0) {
        ripplesRef.current = ripplesRef.current.filter(
          (ripple) => time - ripple.start < 0.95,
        );
      }

      const sensorNow = sensorRef.current;
      const fieldNow = electricField(sensorNow, chargesNow);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      drawFieldScene(
        ctx,
        cssW,
        cssH,
        {
          charges: chargesNow,
          sensor: sensorNow,
          selectedId: selectedRef.current,
          lines: linesRef.current,
          camera: cameraRef.current,
          time,
          showLines: flagsRef.current.showLines,
          showForces: flagsRef.current.showForces,
          activeId,
          ripples: ripplesRef.current,
        },
        fieldNow,
      );
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  // Catat sesi eksplorasi & simpan statistik saat keluar lab.
  useEffect(() => {
    const stats = statsRef.current;
    updateLabProgress("field", (current) => ({
      explorations: (current?.explorations ?? 0) + 1,
      maxCharges: Math.max(current?.maxCharges ?? 0, chargesRef.current.length),
      bestForce: current?.bestForce ?? 0,
    }));
    return () => {
      updateLabProgress("field", (current) => ({
        explorations: current?.explorations ?? 0,
        maxCharges: Math.max(current?.maxCharges ?? 0, stats.maxCharges),
        bestForce: Math.max(current?.bestForce ?? 0, stats.bestForce),
      }));
    };
  }, []);

  /* ---------------------------------------------------------------- */
  /*  Interaksi pointer di kanvas                                      */
  /* ---------------------------------------------------------------- */

  const locateCharge = (proj: Projector, px: number, py: number) => {
    let best: { charge: Charge; info: ChargeScreen; dist: number } | null = null;
    for (const charge of chargesRef.current) {
      const info = chargeScreenInfo(proj, charge);
      const dist = Math.hypot(px - info.top.x, py - info.top.y);
      if (dist <= info.radius + 12 && (!best || dist < best.dist)) {
        best = { charge, info, dist };
      }
    }
    return best;
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    canvas.setPointerCapture(event.pointerId);
    const rect = canvas.getBoundingClientRect();
    const proj = createProjector(rect.width, rect.height, cameraRef.current);
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    const hit = locateCharge(proj, px, py);
    if (hit) {
      setSelectedId(hit.charge.id);
      const world = proj.unprojectPlane(px, py);
      if (world) {
        dragRef.current = {
          kind: "charge",
          id: hit.charge.id,
          offsetX: hit.charge.x - HALF_W - world.x,
          offsetZ: hit.charge.y - HALF_Z - world.z,
          moved: false,
          lastRipple: -1,
        };
      }
      return;
    }

    const sensorBase = proj.project(
      sensorRef.current.x - HALF_W,
      0,
      sensorRef.current.y - HALF_Z,
    );
    const sensorTopProj = proj.project(
      sensorRef.current.x - HALF_W,
      2.7,
      sensorRef.current.y - HALF_Z,
    );
    const sensorDist = Math.min(
      Math.hypot(px - sensorBase.x, py - sensorBase.y),
      Math.hypot(px - sensorTopProj.x, py - sensorTopProj.y),
    );
    if (sensorDist <= 34) {
      const world = proj.unprojectPlane(px, py);
      if (world) {
        dragRef.current = {
          kind: "sensor",
          offsetX: sensorRef.current.x - HALF_W - world.x,
          offsetZ: sensorRef.current.y - HALF_Z - world.z,
        };
      }
      return;
    }

    dragRef.current = {
      kind: "camera",
      startX: event.clientX,
      startY: event.clientY,
      yaw: cameraRef.current.yaw,
      pitch: cameraRef.current.pitch,
      moved: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;

    if (drag.kind === "camera") {
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 4) drag.moved = true;
      if (drag.moved && !autoOrbitRef.current) {
        cameraRef.current = clampCamera({
          yaw: drag.yaw + dx * 0.006,
          pitch: drag.pitch + dy * 0.004,
        });
      }
      return;
    }

    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const proj = createProjector(rect.width, rect.height, cameraRef.current);
    const world = proj.unprojectPlane(
      event.clientX - rect.left,
      event.clientY - rect.top,
    );
    if (!world) return;

    if (drag.kind === "charge") {
      const nx = clamp(world.x + drag.offsetX + HALF_W, 1.8, WORLD_W - 1.8);
      const ny = clamp(world.z + drag.offsetZ + HALF_Z, 1.8, WORLD_H - 1.8);
      const id = drag.id;
      setCharges((prev) =>
        prev.map((charge) =>
          charge.id === id ? { ...charge, x: nx, y: ny } : charge,
        ),
      );
      drag.moved = true;
      const now = timeRef.current;
      if (now - drag.lastRipple > 0.12) {
        drag.lastRipple = now;
        const source = chargesRef.current.find((charge) => charge.id === id);
        spawnRipple(nx, ny, source && source.q >= 0 ? "251,113,133" : "56,189,248");
      }
    } else if (drag.kind === "sensor") {
      const nx = clamp(world.x + drag.offsetX + HALF_W, 0.8, WORLD_W - 0.8);
      const ny = clamp(world.z + drag.offsetZ + HALF_Z, 0.8, WORLD_H - 0.8);
      setSensor({ x: nx, y: ny });
    }
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const drag = dragRef.current;
    dragRef.current = null;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    if (!drag) return;

    if (drag.kind === "camera" && !drag.moved) {
      // Ketukan singkat di lantai memindahkan sensor.
      const rect = canvas.getBoundingClientRect();
      const proj = createProjector(rect.width, rect.height, cameraRef.current);
      const world = proj.unprojectPlane(
        event.clientX - rect.left,
        event.clientY - rect.top,
      );
      if (
        world &&
        Math.abs(world.x) <= HALF_W + 0.5 &&
        Math.abs(world.z) <= HALF_Z + 0.5
      ) {
        const sx = clamp(world.x + HALF_W, 0.8, WORLD_W - 0.8);
        const sy = clamp(world.z + HALF_Z, 0.8, WORLD_H - 0.8);
        setSensor({ x: sx, y: sy });
        setSelectedId(null);
        spawnRipple(sx, sy, "34,211,238");
      }
      return;
    }

    if (drag.kind === "charge" && drag.moved) {
      flashRef.current = { id: drag.id, until: timeRef.current + 1.25 };
      updateLabProgress("field", (current) => ({
        explorations: current?.explorations ?? 0,
        maxCharges: Math.max(
          current?.maxCharges ?? 0,
          statsRef.current.maxCharges,
          chargesRef.current.length,
        ),
        bestForce: Math.max(
          current?.bestForce ?? 0,
          statsRef.current.bestForce,
        ),
      }));
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Aksi panel kontrol                                               */
  /* ---------------------------------------------------------------- */

  const addCharge = (sign: 1 | -1) => {
    const existing = chargesRef.current;
    if (existing.length >= MAX_CHARGES) return;
    const cx = clamp(
      existing.reduce((total, charge) => total + charge.x, 0) /
        Math.max(1, existing.length),
      7,
      WORLD_W - 7,
    );
    const cy = clamp(
      existing.reduce((total, charge) => total + charge.y, 0) /
        Math.max(1, existing.length),
      6,
      WORLD_H - 6,
    );
    let best = { x: clamp(cx + 7, 4, WORLD_W - 4), y: cy, score: -1 };
    const baseAngle = existing.length * 0.9 + 0.4;
    for (let k = 0; k < 16; k += 1) {
      const angle = baseAngle + (k / 16) * Math.PI * 2;
      for (const radius of [9, 6.5, 4.5]) {
        const x = clamp(cx + Math.cos(angle) * radius, 3.5, WORLD_W - 3.5);
        const y = clamp(cy + Math.sin(angle) * radius, 3.5, WORLD_H - 3.5);
        let minDist = Infinity;
        for (const charge of existing) {
          minDist = Math.min(minDist, Math.hypot(charge.x - x, charge.y - y));
        }
        const score = Math.min(minDist, 12) + radius * 0.02;
        if (score > best.score) best = { x, y, score };
      }
    }
    const charge: Charge = {
      id: `q${nextIdRef.current}`,
      x: best.x,
      y: best.y,
      q: sign * 4,
    };
    nextIdRef.current += 1;
    setCharges((prev) => [...prev, charge]);
    setSelectedId(charge.id);
    spawnRipple(charge.x, charge.y, sign > 0 ? "251,113,133" : "56,189,248");
    updateLabProgress("field", (current) => ({
      explorations: current?.explorations ?? 0,
      maxCharges: Math.max(current?.maxCharges ?? 0, existing.length + 1),
      bestForce: Math.max(current?.bestForce ?? 0, statsRef.current.bestForce),
    }));
  };

  const updateSelectedQ = (value: number) => {
    if (!selected) return;
    let q = clamp(Math.round(value * 2) / 2, -MAX_Q, MAX_Q);
    if (Math.abs(q) < 0.5) q = (selected.q >= 0 ? 1 : -1) * 0.5;
    setCharges((prev) =>
      prev.map((charge) =>
        charge.id === selected.id ? { ...charge, q } : charge,
      ),
    );
    spawnRipple(selected.x, selected.y, q >= 0 ? "251,113,133" : "56,189,248");
  };

  const setSelectedSign = (sign: 1 | -1) => {
    if (!selected) return;
    updateSelectedQ(sign * Math.max(0.5, Math.abs(selected.q)));
  };

  const removeSelected = () => {
    if (!selected || charges.length <= 1) return;
    const remaining = charges.filter((charge) => charge.id !== selected.id);
    spawnRipple(
      selected.x,
      selected.y,
      selected.q >= 0 ? "251,113,133" : "56,189,248",
    );
    setCharges(remaining);
    setSelectedId(remaining[0]?.id ?? null);
    updateLabProgress("field", (current) => ({
      explorations: current?.explorations ?? 0,
      maxCharges: Math.max(
        current?.maxCharges ?? 0,
        statsRef.current.maxCharges,
      ),
      bestForce: Math.max(current?.bestForce ?? 0, statsRef.current.bestForce),
    }));
  };

  const changeSpacing = (value: number) => {
    const next = clamp(value, 60, 160);
    if (next === spacing) return;
    const factor = next / spacing;
    const cx =
      charges.reduce((total, charge) => total + charge.x, 0) /
      Math.max(1, charges.length);
    const cy =
      charges.reduce((total, charge) => total + charge.y, 0) /
      Math.max(1, charges.length);
    setCharges((prev) =>
      prev.map((charge) => ({
        ...charge,
        x: clamp(cx + (charge.x - cx) * factor, 1.8, WORLD_W - 1.8),
        y: clamp(cy + (charge.y - cy) * factor, 1.8, WORLD_H - 1.8),
      })),
    );
    if (selected) {
      spawnRipple(
        clamp(cx + (selected.x - cx) * factor, 1.8, WORLD_W - 1.8),
        clamp(cy + (selected.y - cy) * factor, 1.8, WORLD_H - 1.8),
        "167,139,250",
      );
    }
    setSpacing(next);
  };

  const resetCamera = () => {
    cameraRef.current = { ...DEFAULT_CAMERA };
    setAutoOrbit(false);
  };

  const resetLab = () => {
    const fresh = initialCharges();
    nextIdRef.current = 3;
    dragRef.current = null;
    flashRef.current = null;
    cameraRef.current = { ...DEFAULT_CAMERA };
    ripplesRef.current = [];
    setCharges(fresh);
    setSelectedId(fresh[0].id);
    setSensor({ ...INITIAL_SENSOR });
    setSpacing(100);
    setShowLines(true);
    setShowForces(true);
    setAutoOrbit(false);
    spawnRipple(fresh[0].x, fresh[0].y, "251,113,133");
    spawnRipple(fresh[1].x, fresh[1].y, "56,189,248");
  };

  const selectedPositive = (selected?.q ?? 1) >= 0;
  const spacingText =
    charges.length > 1 ? `${fmtCm(meanDistance)} cm` : "—";

  const observation = (() => {
    const parts: string[] = [
      `Ada ${charges.length} muatan: ${posCount} positif dan ${negCount} negatif.`,
    ];
    if (nearestPair) {
      const kind = interactionLabel(nearestPair.a.q, nearestPair.b.q);
      parts.push(
        `Pasangan terdekat ${formatMicro(nearestPair.a.q)} dan ${formatMicro(nearestPair.b.q)} berjarak ${fmtCm(nearestPair.d)} cm sehingga keduanya saling ${
          kind === "Tolak-menolak" ? "menolak" : "menarik"
        }.`,
      );
    }
    if (charges.length > 1) {
      if (Math.abs(netQ) < 0.01) {
        parts.push(
          "Jumlah muatan positif dan negatif seimbang, sehingga muatan total sistem netral.",
        );
      } else {
        parts.push(
          `Muatan total sistem ${netQ > 0 ? "positif" : "negatif"} (${formatCharge(netQ)}).`,
        );
      }
    }
    if (spacing < 95 && charges.length > 1) {
      parts.push(
        `Karena jarak dirapatkan menjadi ${spacing}% skala awal (rata-rata ${spacingText}), gaya Coulomb makin besar — ingat F ∝ 1/r².`,
      );
    } else if (spacing > 105 && charges.length > 1) {
      parts.push(
        `Karena jarak direntangkan menjadi ${spacing}% skala awal (rata-rata ${spacingText}), gaya Coulomb melemah — ingat F ∝ 1/r².`,
      );
    }
    if (field.magnitude > 0.01) {
      parts.push(
        `Di titik sensor, kuat medan E = ${formatSci(field.magnitude, 2)} N/C dan potensial V = ${formatSci(potential, 2)} V. Geser sensor atau ubah muatan untuk melihat nilainya berubah.`,
      );
    } else {
      parts.push(
        "Di titik sensor, kuat medan E = 0 N/C karena medan dari muatan-muatan saling meniadakan.",
      );
    }
    return parts.join(" ");
  })();

  return (
    <div id="lab-field" data-lab-view="field">
      <LabInstructions steps={STEPS} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0">
          <div
            ref={wrapRef}
            className="lab-canvas-shell aspect-[4/3] sm:aspect-[16/10]"
          >
            <canvas
              ref={canvasRef}
              className="lab-stage-canvas cursor-grab active:cursor-grabbing"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              role="img"
              aria-label={`Ruang medan listrik 3D dengan ${charges.length} muatan. Kuat medan di sensor ${formatSci(field.magnitude, 2)} newton per coulomb. Seret muatan untuk memindahkan, seret latar untuk memutar kamera.`}
            />
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#050816]/80 px-3 py-1.5 text-[10.5px] font-bold text-slate-100 backdrop-blur">
                <Compass size={12} className="text-cyan-300" />
                Ruang Medan 3D
                <span className="font-mono text-cyan-200">
                  · {charges.length}/{MAX_CHARGES}
                </span>
              </span>
              <span
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cyan-300/25 bg-[#050816]/80 px-3 py-1.5 font-mono text-[10.5px] font-bold text-cyan-100 backdrop-blur"
                data-testid="field-hud-e"
              >
                <Zap size={11} className="text-cyan-300" />E ={" "}
                {formatSci(field.magnitude, 2)} N/C
              </span>
            </div>
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
              <span className="hidden rounded-full border border-white/10 bg-[#050816]/70 px-2.5 py-1 text-[10px] font-semibold text-slate-300 backdrop-blur sm:inline-flex">
                Seret muatan · klik lantai untuk pindah sensor · seret latar untuk memutar kamera
              </span>
              <button
                type="button"
                onClick={resetCamera}
                data-testid="field-reset-camera"
                className="pointer-events-auto ml-auto inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#050816]/80 px-3 text-[10.5px] font-bold text-slate-100 backdrop-blur transition hover:border-cyan-300/50 hover:bg-cyan-400/15"
                aria-label="Atur ulang sudut kamera"
              >
                <RotateCw size={12} className="text-cyan-300" />
                Kamera
              </button>
            </div>
          </div>

          <div className="mt-3 hidden flex-wrap items-center gap-2 text-[11px] text-slate-400 sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-400" /> Muatan positif
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" /> Muatan negatif
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> Garis medan & vektor E
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" /> Vektor gaya Coulomb
            </span>
          </div>
        </div>

        <aside className="min-w-0 space-y-4">
          <section className="lab-panel p-4 sm:p-5" aria-label="Susun muatan">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-cyan-300">
                <Plus size={13} />
                Susun Muatan
              </div>
              <span className="font-mono text-[10.5px] font-bold text-slate-400">
                {charges.length}/{MAX_CHARGES} muatan
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => addCharge(1)}
                disabled={charges.length >= MAX_CHARGES}
                data-testid="field-add-positive"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-rose-300/30 bg-rose-400/12 px-2 text-xs font-extrabold text-rose-100 transition hover:bg-rose-400/20 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Plus size={14} />
                Positif
              </button>
              <button
                type="button"
                onClick={() => addCharge(-1)}
                disabled={charges.length >= MAX_CHARGES}
                data-testid="field-add-negative"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-sky-300/30 bg-sky-400/12 px-2 text-xs font-extrabold text-sky-100 transition hover:bg-sky-400/20 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Minus size={14} />
                Negatif
              </button>
            </div>

            <div
              className="mt-3 flex flex-wrap gap-1.5"
              role="group"
              aria-label="Daftar muatan"
            >
              {charges.map((charge, index) => {
                const active = charge.id === selectedId;
                const positive = charge.q >= 0;
                return (
                  <button
                    key={charge.id}
                    type="button"
                    onClick={() => setSelectedId(charge.id)}
                    aria-pressed={active}
                    data-testid={`field-chip-${index}`}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-bold transition ${
                      active
                        ? positive
                          ? "border-rose-300/70 bg-rose-400/15 text-rose-50"
                          : "border-sky-300/70 bg-sky-400/15 text-sky-50"
                        : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.07]"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        positive ? "bg-rose-400" : "bg-sky-400"
                      }`}
                    />
                    {formatMicro(charge.q)}
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="field-spacing"
                  className="text-xs font-bold text-slate-100"
                >
                  Rentang jarak muatan
                </label>
                <span className="font-mono text-xs font-bold text-violet-300">
                  {spacing}%
                </span>
              </div>
              <input
                id="field-spacing"
                data-testid="field-spacing"
                type="range"
                min={60}
                max={160}
                step={5}
                value={spacing}
                onChange={(event) => changeSpacing(Number(event.target.value))}
                className="lab-range mt-1.5"
                style={
                  {
                    "--range-accent": "#a78bfa",
                    "--range-fill": `${((spacing - 60) / 100) * 100}%`,
                  } as CSSProperties
                }
                aria-valuetext={`${spacing} persen, jarak rata-rata ${spacingText}`}
              />
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Jarak rata-rata antar muatan:{" "}
                <span className="font-mono font-bold text-slate-200">
                  {spacingText}
                </span>
                . Geser ke kiri untuk merapatkan, ke kanan untuk merentangkan.
              </p>
            </div>
          </section>

          <section className="lab-panel p-4 sm:p-5" aria-label="Atur muatan terpilih">
            <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-cyan-300">
              <SlidersHorizontal size={13} />
              Muatan Terpilih
            </div>

            {selected ? (
              <>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-extrabold ${
                      selectedPositive
                        ? "border-rose-300/30 bg-rose-400/10 text-rose-200"
                        : "border-sky-300/30 bg-sky-400/10 text-sky-200"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        selectedPositive ? "bg-rose-400" : "bg-sky-400"
                      }`}
                    />
                    {selectedPositive ? "Muatan positif" : "Muatan negatif"}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-300">
                    {formatMicro(selected.q)}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <label
                    htmlFor="field-q"
                    className="text-xs font-bold text-slate-100"
                  >
                    Besar muatan q
                  </label>
                  <span className="font-mono text-[10.5px] text-slate-400">
                    −10 … +10 µC
                  </span>
                </div>
                <input
                  id="field-q"
                  data-testid="field-q"
                  type="range"
                  min={-MAX_Q}
                  max={MAX_Q}
                  step={0.5}
                  value={selected.q}
                  onChange={(event) =>
                    updateSelectedQ(Number(event.target.value))
                  }
                  className="lab-range mt-1.5"
                  style={
                    {
                      "--range-accent": selectedPositive ? "#fb7185" : "#38bdf8",
                      "--range-fill": `${((selected.q + MAX_Q) / (MAX_Q * 2)) * 100}%`,
                    } as CSSProperties
                  }
                  aria-valuetext={formatMicro(selected.q)}
                />
                <div className="-mt-0.5 flex justify-between font-mono text-[10px] text-slate-500">
                  <span>−10</span>
                  <span>0</span>
                  <span>+10</span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSign(1)}
                    aria-pressed={selectedPositive}
                    data-testid="field-sign-positive"
                    className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition ${
                      selectedPositive
                        ? "border-rose-300/50 bg-rose-400/15 text-rose-100"
                        : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                    }`}
                  >
                    <Plus size={13} /> Positif
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSign(-1)}
                    aria-pressed={!selectedPositive}
                    data-testid="field-sign-negative"
                    className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition ${
                      !selectedPositive
                        ? "border-sky-300/50 bg-sky-400/15 text-sky-100"
                        : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                    }`}
                  >
                    <Minus size={13} /> Negatif
                  </button>
                </div>

                <div className="lab-panel-soft mt-3 flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-400">
                      Gaya total pada muatan ini
                    </p>
                    <p
                      className="mt-0.5 truncate font-mono text-lg font-extrabold text-orange-200"
                      data-testid="field-force"
                    >
                      {selectedForce
                        ? `${formatSci(selectedForce.magnitude, 2)} N`
                        : "0 N"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeSelected}
                    disabled={charges.length <= 1}
                    data-testid="field-remove"
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-bold text-slate-100 transition hover:border-rose-300/40 hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-35"
                    aria-label="Hapus muatan terpilih"
                  >
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                  Vektor oranye di kanvas adalah resultan gaya Coulomb dari
                  semua muatan lain pada muatan terpilih.
                </p>
              </>
            ) : (
              <p className="mt-3 text-[11.5px] leading-relaxed text-slate-400">
                Ketuk salah satu bola muatan di kanvas atau tombol muatan di
                atas untuk memilihnya, mengubah nilai q, atau menghapusnya.
              </p>
            )}
          </section>

          <section className="lab-panel p-4 sm:p-5" aria-label="Pembacaan sensor">
            <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-cyan-300">
              <Crosshair size={13} />
              Pembacaan Sensor
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="lab-panel-soft min-w-0 p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-400">
                  Kuat medan E
                </p>
                <p
                  className="mt-1 break-words font-mono text-[15px] font-extrabold leading-snug text-cyan-200"
                  data-testid="field-e"
                >
                  {formatSci(field.magnitude, 2)}
                  <span className="ml-1 text-[10px] font-bold text-slate-400">
                    N/C
                  </span>
                </p>
              </div>
              <div className="lab-panel-soft min-w-0 p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-400">
                  Potensial V
                </p>
                <p
                  className="mt-1 break-words font-mono text-[15px] font-extrabold leading-snug text-violet-200"
                  data-testid="field-v"
                >
                  {formatSci(potential, 2)}
                  <span className="ml-1 text-[10px] font-bold text-slate-400">
                    V
                  </span>
                </p>
              </div>
            </div>

            <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
              <Sparkles size={13} className="mt-0.5 shrink-0 text-amber-300" />
              <span>
                Probe di x = {fmtCm(sensor.x)} cm, y = {fmtCm(sensor.y)} cm.
                Klik lantai atau seret probe untuk memindahkan titik uji.
              </span>
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <EffectToggle
                active={showLines}
                onClick={() => setShowLines((value) => !value)}
                icon={Waves}
                label="Garis medan"
                testId="field-toggle-lines"
                tone="cyan"
              />
              <EffectToggle
                active={showForces}
                onClick={() => setShowForces((value) => !value)}
                icon={Zap}
                label="Vektor gaya"
                testId="field-toggle-forces"
                tone="amber"
              />
              <EffectToggle
                active={autoOrbit}
                onClick={() => setAutoOrbit((value) => !value)}
                icon={Orbit}
                label="Putar kamera"
                testId="field-toggle-orbit"
                tone="violet"
              />
            </div>

            <button
              type="button"
              onClick={resetLab}
              data-testid="field-reset"
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-xs font-bold text-slate-100 transition hover:bg-white/10"
            >
              <RotateCcw size={14} />
              Atur ulang eksperimen
            </button>
          </section>
        </aside>
      </div>

      <ScienceSection
        paragraphs={[
          "Setiap muatan listrik menimbulkan medan listrik di ruang sekitarnya. Garis medan digambar keluar dari muatan positif dan masuk menuju muatan negatif; semakin rapat garisnya, semakin kuat medan di daerah itu.",
          "Muatan lain di dalam medan mengalami gaya Coulomb F = qE. Dua muatan sejenis saling menolak sehingga vektor gayanya menjauhi pasangan, sedangkan dua muatan berbeda jenis saling menarik sehingga vektornya mengarah ke pasangan. Resultan semua gaya itulah yang ditunjukkan panah oranye.",
          "Kuat medan dan potensial di titik sensor dihitung dengan prinsip superposisi: jumlahkan kontribusi setiap muatan, E = k|q|/r² dan V = kq/r. Karena bergantung pada 1/r², merapatkan muatan (slider rentang jarak) membuat medan dan gaya membesar dengan cepat, sedangkan merentangkannya melemahkan keduanya.",
        ]}
        points={[
          {
            title: "Garis medan",
            text: "Selalu keluar dari muatan positif dan masuk ke muatan negatif, tidak pernah saling berpotongan.",
          },
          {
            title: "Arah vektor E",
            text: "Di sekitar muatan positif medan menjauhi muatan; di sekitar muatan negatif medan menuju muatan.",
          },
          {
            title: "Gaya Coulomb",
            text: "Muatan sejenis tolak-menolak, muatan berbeda jenis tarik-menarik; besar gaya sebanding dengan hasil kali muatan dan berbanding balik kuadrat jarak.",
          },
          {
            title: "Superposisi",
            text: "Medan total di sensor adalah penjumlahan vektor medan dari setiap muatan, sehingga bisa saling menguatkan atau melemahkan hingga nol.",
          },
        ]}
        formulas={[
          { label: "Kuat medan satu muatan", tex: "E = k\\,\\frac{|q|}{r^2}" },
          {
            label: "Gaya Coulomb pada muatan",
            tex: "F = k\\,\\frac{|q_1 q_2|}{r^2} = |q|\\,E",
          },
          { label: "Potensial listrik", tex: "V = k\\,\\frac{q}{r}" },
        ]}
        observation={observation}
      />
    </div>
  );
}

const TOGGLE_TONES = {
  cyan: "border-cyan-300/50 bg-cyan-400/15 text-cyan-100",
  amber: "border-orange-300/50 bg-orange-400/15 text-orange-100",
  violet: "border-violet-300/50 bg-violet-400/15 text-violet-100",
} as const;

function EffectToggle({
  active,
  onClick,
  icon: Icon,
  label,
  testId,
  tone,
}: {
  active: boolean;
  onClick: () => void;
  icon: LucideIcon;
  label: string;
  testId: string;
  tone: keyof typeof TOGGLE_TONES;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-testid={testId}
      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-bold transition ${
        active
          ? TOGGLE_TONES[tone]
          : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:bg-white/[0.06]"
      }`}
    >
      <Icon size={13} />
      {label}
    </button>
  );
}
