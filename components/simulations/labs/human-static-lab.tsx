"use client";

import {
  ArrowDown,
  ArrowUp,
  Gauge,
  Hand,
  Minus,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Zap,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from "react";
import { updateLabProgress } from "@/lib/labs";
import { clamp } from "@/lib/utils";
import {
  drawDarkBackdrop,
  drawStars,
  fitBottomStage,
  lerp,
  makeStars,
  roundedRect,
  smoothstep,
} from "./lab-canvas-utils";
import { LabInstructions, ScienceSection, type LabStep } from "./lab-kit";

const STAGE_W = 900;
const STAGE_H = 560;
const FLOOR_Y = 488;
const GX = 662;
const DOME_CY = 212;
const DOME_R = 78;
const CHAR_FAR_X = 236;
const CHAR_TOUCH_X = 464;
const STOOL_TOP = 464;
const MAX_CHARGE_NC = 300;
const HAIR_COUNT = 30;
const DEG = Math.PI / 180;

const STEPS: LabStep[] = [
  {
    icon: SlidersHorizontal,
    title: "Atur intensitas",
    text: "Geser slider untuk menentukan target muatan kubah, lalu tekan Mulai.",
  },
  {
    icon: Hand,
    title: "Sentuhkan ke kubah",
    text: "Karakter berjalan mendekat dan menyentuh kubah generator Van de Graaff.",
  },
  {
    icon: Zap,
    title: "Amati rambut berdiri",
    text: "Perhatikan muatan berpindah dan rambut terangkat saat intensitas dinaikkan.",
  },
];

const STARS = makeStars(52, 11, STAGE_W, STAGE_H);

type Phase =
  | "idle"
  | "approaching"
  | "retreating"
  | "transfer"
  | "charged"
  | "generating"
  | "discharging"
  | "holding"
  | "standby";

const PHASE_META: Record<Phase, { label: string; dot: string; text: string }> = {
  idle: {
    label: "Siap",
    dot: "bg-slate-400",
    text: "Atur intensitas, lalu tekan Mulai. Karakter akan mendekati generator dan menyentuh kubahnya.",
  },
  approaching: {
    label: "Mendekati generator",
    dot: "bg-cyan-300",
    text: "Karakter berjalan menuju kubah. Sabuk generator mulai memindahkan muatan ke kubah.",
  },
  retreating: {
    label: "Menjauh dari generator",
    dot: "bg-amber-300",
    text: "Karakter menjauh dari kubah. Muatan yang sudah ada di tubuhnya perlahan meresap.",
  },
  transfer: {
    label: "Memindahkan muatan",
    dot: "bg-cyan-300",
    text: "Muatan mengalir dari kubah ke tubuh melalui sentuhan (konduksi). Rambut mulai terangkat.",
  },
  charged: {
    label: "Rambut berdiri!",
    dot: "bg-emerald-300",
    text: "Rambut berdiri karena tiap helai bermuatan sejenis saling menolak. Muatan tubuh mendekati target.",
  },
  generating: {
    label: "Kubah terisi muatan",
    dot: "bg-sky-300",
    text: "Generator aktif dan kubah terisi muatan. Sentuhkan tangan ke kubah untuk memindahkan muatan ke tubuh.",
  },
  discharging: {
    label: "Muatan meresap",
    dot: "bg-amber-300",
    text: "Generator berhenti. Muatan tubuh perlahan hilang sehingga rambut kembali turun.",
  },
  holding: {
    label: "Muatan bertahan",
    dot: "bg-violet-300",
    text: "Karakter tidak lagi menyentuh kubah, tetapi muatan masih bertahan sebentar di tubuhnya.",
  },
  standby: {
    label: "Menunggu generator",
    dot: "bg-slate-400",
    text: "Sentuh kubah untuk mulai memindahkan muatan. Tekan Mulai untuk menyalakan generator.",
  },
};

type Strand = {
  rootDeg: number;
  restDeg: number;
  liftDeg: number;
  angle: number;
  vel: number;
  len: number;
  width: number;
  phase: number;
  curl: number;
  hue: number;
  lightness: number;
};

type HumanSim = {
  charT: number;
  domeQ: number;
  personQ: number;
  domeLift: number;
  lift: number;
  strands: Strand[];
  time: number;
  walkPhase: number;
  trendRefLift: number;
  trendTimer: number;
  trend: -1 | 0 | 1;
  lastUi: number;
  maxLiftSaved: number;
  lastSavedLift: number;
};

type HumanControls = { genOn: boolean; closeTarget: boolean; intensity: number };

type HumanUi = {
  charge: number;
  domeCharge: number;
  lift: number;
  trend: -1 | 0 | 1;
  phase: Phase;
  touching: boolean;
};

function createStrands(): Strand[] {
  return Array.from({ length: HAIR_COUNT }, (_, index) => {
    const t = index / (HAIR_COUNT - 1);
    const rootDeg = 178 + t * 140;
    const restDeg = 152 - t * 44;
    const liftDeg = rootDeg <= 270 ? rootDeg : rootDeg - 360;
    return {
      rootDeg,
      restDeg,
      liftDeg,
      angle: restDeg,
      vel: 0,
      len: 76 + 34 * Math.sin(Math.PI * t) + ((index * 37) % 11),
      width: 4.2 + ((index * 5) % 3) * 0.75,
      phase: index * 1.37,
      curl: (index % 2 === 0 ? 1 : -1) * (5 + (index % 4) * 2.2),
      hue: 244 + ((index * 13) % 22),
      lightness: 36 + ((index * 7) % 16),
    };
  });
}

function createSim(): HumanSim {
  return {
    charT: 0,
    domeQ: 0,
    personQ: 0,
    domeLift: 0,
    lift: 0,
    strands: createStrands(),
    time: 0,
    walkPhase: 0,
    trendRefLift: 0,
    trendTimer: 0,
    trend: 0,
    lastUi: -1,
    maxLiftSaved: 0,
    lastSavedLift: 0,
  };
}

const INITIAL_UI: HumanUi = {
  charge: 0,
  domeCharge: 0,
  lift: 0,
  trend: 0,
  phase: "idle",
  touching: false,
};

function phaseFor(controls: HumanControls, sim: HumanSim): Phase {
  const touching = controls.closeTarget && sim.charT >= 0.985;
  const moving =
    Math.abs(sim.charT - (controls.closeTarget ? 1 : 0)) > 0.01;
  if (!controls.genOn && !controls.closeTarget && sim.lift < 0.01 && sim.charT < 0.01) {
    return "idle";
  }
  if (moving) return controls.closeTarget ? "approaching" : "retreating";
  const targetQ = MAX_CHARGE_NC * controls.intensity;
  if (controls.genOn && touching) {
    return sim.personQ >= Math.max(0, targetQ - 6) && sim.lift > 0.15
      ? "charged"
      : "transfer";
  }
  if (controls.genOn) return "generating";
  if (touching) return sim.lift > 0.04 ? "discharging" : "standby";
  if (sim.lift > 0.04) return "holding";
  return "idle";
}

function updateHumanSim(
  sim: HumanSim,
  controls: HumanControls,
  dt: number,
  timeSec: number,
  setUi: Dispatch<SetStateAction<HumanUi>>,
) {
  sim.time = timeSec;
  const targetT = controls.closeTarget ? 1 : 0;
  const prevT = sim.charT;
  if (sim.charT !== targetT) {
    const step = dt / 1.6;
    sim.charT =
      sim.charT < targetT
        ? Math.min(targetT, sim.charT + step)
        : Math.max(targetT, sim.charT - step);
  }
  if (Math.abs(sim.charT - prevT) > 1e-6) {
    sim.walkPhase += Math.abs(sim.charT - prevT) * 16;
  }

  const touching = controls.closeTarget && sim.charT >= 0.985;
  const targetQ = MAX_CHARGE_NC * controls.intensity;
  const expApproach = (tau: number) => 1 - Math.exp(-dt / tau);

  if (controls.genOn) {
    sim.domeQ += (targetQ - sim.domeQ) * expApproach(1.05);
    if (touching) {
      sim.personQ += (targetQ - sim.personQ) * expApproach(1.05);
    } else {
      sim.personQ *= Math.exp(-dt / 9);
    }
  } else {
    sim.domeQ *= Math.exp(-dt / 2.2);
    sim.personQ *= Math.exp(-dt / (touching ? 1.7 : 8));
  }
  if (sim.personQ < 0.04) sim.personQ = 0;
  if (sim.domeQ < 0.04) sim.domeQ = 0;

  const domeTarget = clamp(sim.domeQ / (MAX_CHARGE_NC * 0.8), 0, 1);
  sim.domeLift += (domeTarget - sim.domeLift) * (1 - Math.exp(-dt * 5));

  const liftTarget = 1 - Math.exp(-Math.max(0, sim.personQ - 5) / 82);
  sim.lift += (liftTarget - sim.lift) * (1 - Math.exp(-dt * 4.2));
  if (sim.lift < 0.002) sim.lift = 0;
  sim.maxLiftSaved = Math.max(sim.maxLiftSaved, sim.lift);

  const stiffness = 64;
  const damping = 8.5;
  for (const strand of sim.strands) {
    const jitter =
      Math.sin(timeSec * 9.5 + strand.phase) * 2.6 * sim.lift +
      Math.sin(timeSec * 21 + strand.phase * 2.3) * 1.2 * sim.lift;
    const target =
      strand.restDeg + sim.lift * (strand.liftDeg - strand.restDeg) + jitter;
    strand.vel +=
      ((target - strand.angle) * stiffness - strand.vel * damping) * dt;
    strand.angle += strand.vel * dt;
  }

  sim.trendTimer += dt;
  if (sim.trendTimer >= 0.35) {
    const delta = sim.lift - sim.trendRefLift;
    sim.trend = delta > 0.012 ? 1 : delta < -0.012 ? -1 : 0;
    sim.trendRefLift = sim.lift;
    sim.trendTimer = 0;
  }

  // Simpan kemajuan penting tanpa menunggu pengguna keluar dari lab.
  if (sim.lift > sim.lastSavedLift + 0.12) {
    sim.lastSavedLift = sim.lift;
    updateLabProgress("human", (current) => ({
      runs: current?.runs ?? 0,
      maxLift: Math.min(1, Math.max(current?.maxLift ?? 0, sim.maxLiftSaved)),
      lastCharge: Math.round(sim.personQ),
    }));
  }

  if (timeSec - sim.lastUi > 0.09) {
    sim.lastUi = timeSec;
    const phase = phaseFor(controls, sim);
    setUi({
      charge: sim.personQ,
      domeCharge: sim.domeQ,
      lift: sim.lift,
      trend: sim.trend,
      phase,
      touching,
    });
  }
}

/* ------------------------------------------------------------------ */
/*  Canvas drawing                                                     */
/* ------------------------------------------------------------------ */

function strandRoot(headX: number, headY: number, rootDeg: number) {
  const angle = rootDeg * DEG;
  return {
    x: headX + Math.cos(angle) * 30,
    y: headY + Math.sin(angle) * 33,
  };
}

function quadraticPoint(
  p0: { x: number; y: number },
  c: { x: number; y: number },
  p1: { x: number; y: number },
  t: number,
) {
  const inv = 1 - t;
  return {
    x: inv * inv * p0.x + 2 * inv * t * c.x + t * t * p1.x,
    y: inv * inv * p0.y + 2 * inv * t * c.y + t * t * p1.y,
  };
}

function cubicPoint(
  p0: { x: number; y: number },
  c1: { x: number; y: number },
  c2: { x: number; y: number },
  p3: { x: number; y: number },
  t: number,
) {
  const inv = 1 - t;
  return {
    x:
      inv * inv * inv * p0.x +
      3 * inv * inv * t * c1.x +
      3 * inv * t * t * c2.x +
      t * t * t * p3.x,
    y:
      inv * inv * inv * p0.y +
      3 * inv * inv * t * c1.y +
      3 * inv * t * t * c2.y +
      t * t * t * p3.y,
  };
}

function drawPlus(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  glow = 0,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  if (glow > 0) {
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.4, size * 0.42);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
  ctx.restore();
}

function drawCrackles(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  time: number,
  alpha: number,
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const slice = Math.floor(time * 10);
  for (let i = 0; i < 4; i += 1) {
    const seed = slice * 3 + i * 11;
    const rnd = Math.abs(Math.sin(seed * 12.9898));
    const angle = -Math.PI * (0.08 + 0.84 * rnd);
    const start = {
      x: cx + Math.cos(angle) * radius * 0.99,
      y: cy + Math.sin(angle) * radius * 0.99,
    };
    const length = 16 + rnd * 20;
    const mid = {
      x: start.x + Math.cos(angle) * length * 0.5 + Math.sin(seed * 1.7) * 7,
      y: start.y + Math.sin(angle) * length * 0.5 + Math.cos(seed * 2.3) * 6,
    };
    const end = {
      x: start.x + Math.cos(angle + 0.25) * length,
      y: start.y + Math.sin(angle + 0.25) * length,
    };
    ctx.globalAlpha = alpha * (0.3 + 0.55 * Math.abs(Math.sin(seed * 2.1)));
    ctx.strokeStyle = "#a5f3fc";
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(mid.x, mid.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGenerator(
  ctx: CanvasRenderingContext2D,
  sim: HumanSim,
  controls: HumanControls,
  time: number,
) {
  const on = controls.genOn;
  ctx.save();

  // bayangan lantai
  const shadow = ctx.createRadialGradient(GX, FLOOR_Y + 2, 6, GX, FLOOR_Y + 2, 116);
  shadow.addColorStop(0, "rgba(2,6,23,0.8)");
  shadow.addColorStop(1, "rgba(2,6,23,0)");
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(GX, FLOOR_Y + 4, 116, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // pendar kubah
  if (sim.domeLift > 0.02) {
    const glow = ctx.createRadialGradient(GX, DOME_CY, DOME_R * 0.55, GX, DOME_CY, DOME_R * 2.35);
    glow.addColorStop(0, `rgba(56,189,248,${0.36 * sim.domeLift})`);
    glow.addColorStop(0.55, `rgba(139,92,246,${0.18 * sim.domeLift})`);
    glow.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(GX, DOME_CY, DOME_R * 2.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // landasan
  const baseGrad = ctx.createLinearGradient(GX - 76, 438, GX + 76, FLOOR_Y);
  baseGrad.addColorStop(0, "#1e293b");
  baseGrad.addColorStop(0.45, "#3b4d6d");
  baseGrad.addColorStop(1, "#0b1226");
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.moveTo(GX - 78, FLOOR_Y);
  ctx.lineTo(GX - 58, 438);
  ctx.lineTo(GX + 58, 438);
  ctx.lineTo(GX + 78, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(125,211,252,0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // pelat atas
  roundedRect(ctx, GX - 62, 430, 124, 12, 6);
  ctx.fillStyle = "#0f172a";
  ctx.fill();
  ctx.strokeStyle = "rgba(148,163,184,0.4)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // panel kontrol
  roundedRect(ctx, GX - 40, 448, 80, 27, 8);
  ctx.fillStyle = "rgba(2,6,23,0.68)";
  ctx.fill();
  ctx.strokeStyle = "rgba(56,189,248,0.32)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const blink = 0.55 + 0.45 * Math.sin(time * 6);
  ctx.fillStyle = on ? `rgba(52,211,153,${0.5 + 0.5 * blink})` : "rgba(100,116,139,0.55)";
  ctx.beginPath();
  ctx.arc(GX - 24, 461, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = on ? `rgba(251,191,36,${0.35 + 0.55 * blink})` : "rgba(100,116,139,0.4)";
  ctx.beginPath();
  ctx.arc(GX - 9, 461, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(148,163,184,0.35)";
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(GX + 7 + i * 9, 461, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // kaki karet
  ctx.fillStyle = "#060b1c";
  roundedRect(ctx, GX - 84, FLOOR_Y - 6, 168, 12, 6);
  ctx.fill();

  // tiang
  const colGrad = ctx.createLinearGradient(GX - 28, 0, GX + 28, 0);
  colGrad.addColorStop(0, "#0a1124");
  colGrad.addColorStop(0.32, "#33435f");
  colGrad.addColorStop(0.55, "#6b7c99");
  colGrad.addColorStop(1, "#0a1124");
  ctx.fillStyle = colGrad;
  roundedRect(ctx, GX - 28, 272, 56, 162, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(148,163,184,0.3)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // jendela sabuk
  roundedRect(ctx, GX - 11, 284, 22, 140, 9);
  ctx.fillStyle = "#040817";
  ctx.fill();
  ctx.strokeStyle = "rgba(56,189,248,0.3)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.save();
  roundedRect(ctx, GX - 11, 284, 22, 140, 9);
  ctx.clip();
  const beltOffset = on ? (time * 96) % 22 : 0;
  for (let i = 0; i < 9; i += 1) {
    const y = 432 - ((i * 22 + beltOffset) % 156);
    ctx.strokeStyle = on ? "rgba(103,232,249,0.68)" : "rgba(100,116,139,0.35)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(GX - 8, y);
    ctx.lineTo(GX + 8, y - 8);
    ctx.stroke();
  }
  ctx.restore();

  // roller
  for (const ry of [292, 420]) {
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(GX, ry, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(125,211,252,0.55)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.save();
    ctx.translate(GX, ry);
    ctx.rotate(on ? time * 5 : 0.3);
    ctx.strokeStyle = "rgba(226,232,240,0.72)";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-5.5, 0);
    ctx.lineTo(5.5, 0);
    ctx.moveTo(0, -5.5);
    ctx.lineTo(0, 5.5);
    ctx.stroke();
    ctx.restore();
  }

  // partikel muatan di sabuk
  if (on) {
    for (let i = 0; i < 5; i += 1) {
      const cycle = (time * 112 + i * 29) % 136;
      const y = 426 - cycle;
      const alpha = 0.35 + 0.65 * Math.sin((cycle / 136) * Math.PI);
      drawPlus(ctx, GX, y, 3.2, "#fde68a", alpha, 6);
    }
  }

  // bola logam (kubah)
  const domeGrad = ctx.createRadialGradient(
    GX - 28,
    DOME_CY - 30,
    6,
    GX,
    DOME_CY,
    DOME_R + 8,
  );
  domeGrad.addColorStop(0, "#f8fafc");
  domeGrad.addColorStop(0.3, "#cbd5e1");
  domeGrad.addColorStop(0.66, "#64748b");
  domeGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(GX, DOME_CY, DOME_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(226,232,240,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(GX, DOME_CY, DOME_R - 14, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();
  ctx.restore();

  // tanda + di permukaan kubah
  const pluses: ReadonlyArray<readonly [number, number]> = [
    [-36, -24],
    [-6, -44],
    [26, -30],
    [44, 4],
    [-44, 12],
    [-20, 40],
    [22, 40],
    [-4, 8],
  ];
  pluses.forEach(([dx, dy], index) => {
    const alpha = clamp(sim.domeLift * 1.3 - index * 0.04, 0, 1);
    if (alpha <= 0.03) return;
    drawPlus(ctx, GX + dx, DOME_CY + dy, 5, "#e0f2fe", 0.35 + 0.65 * alpha, 12 * alpha);
  });

  if (on || sim.domeLift > 0.3) {
    drawCrackles(ctx, GX, DOME_CY, DOME_R, time, 0.4 + 0.6 * sim.domeLift);
  }

  // terminal atas
  ctx.fillStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.arc(GX, DOME_CY - DOME_R - 4, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(30,41,59,0.6)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

function drawStool(ctx: CanvasRenderingContext2D, cx: number) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, FLOOR_Y + 2, 4, cx, FLOOR_Y + 2, 96);
  glow.addColorStop(0, "rgba(139,92,246,0.28)");
  glow.addColorStop(1, "rgba(139,92,246,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(cx, FLOOR_Y + 6, 96, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // kolom & landasan
  const baseGrad = ctx.createLinearGradient(cx - 54, 480, cx + 54, 492);
  baseGrad.addColorStop(0, "#1e293b");
  baseGrad.addColorStop(0.5, "#475569");
  baseGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = baseGrad;
  roundedRect(ctx, cx - 54, 483, 108, 9, 4.5);
  ctx.fill();
  roundedRect(ctx, cx - 16, 469, 32, 16, 4);
  ctx.fillStyle = "#334155";
  ctx.fill();
  ctx.strokeStyle = "rgba(148,163,184,0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // papan atas isolator
  const topGrad = ctx.createLinearGradient(cx - 64, STOOL_TOP, cx + 64, STOOL_TOP + 12);
  topGrad.addColorStop(0, "#5b21b6");
  topGrad.addColorStop(0.5, "#7c3aed");
  topGrad.addColorStop(1, "#312e81");
  ctx.fillStyle = topGrad;
  roundedRect(ctx, cx - 64, STOOL_TOP - 3, 128, 11, 5.5);
  ctx.fill();
  ctx.strokeStyle = "rgba(196,181,253,0.65)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // pita peringatan isolator
  ctx.save();
  roundedRect(ctx, cx - 54, STOOL_TOP + 1, 108, 4, 2);
  ctx.clip();
  for (let i = -2; i < 16; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(251,191,36,0.85)" : "rgba(15,23,42,0.9)";
    ctx.beginPath();
    const x = cx - 54 + i * 12;
    ctx.moveTo(x, STOOL_TOP + 5);
    ctx.lineTo(x + 6, STOOL_TOP + 1);
    ctx.lineTo(x + 12, STOOL_TOP + 1);
    ctx.lineTo(x + 6, STOOL_TOP + 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  sim: HumanSim,
  controls: HumanControls,
  time: number,
) {
  const eased = smoothstep(sim.charT);
  const cx = lerp(CHAR_FAR_X, CHAR_TOUCH_X, eased);
  const targetT = controls.closeTarget ? 1 : 0;
  const moving = Math.abs(sim.charT - targetT) > 0.008;
  const bob = moving ? -Math.abs(Math.sin(sim.walkPhase)) * 4 : Math.sin(time * 2.1) * 1.1;
  const stride = moving ? Math.sin(sim.walkPhase) * 14 : 0;
  const reach = smoothstep(clamp((sim.charT - 0.2) / 0.78, 0, 1));
  const touching = controls.closeTarget && sim.charT >= 0.985;

  // bayangan & bangku
  drawStool(ctx, cx);
  ctx.save();
  ctx.fillStyle = "rgba(2,6,23,0.45)";
  ctx.beginPath();
  ctx.ellipse(cx, STOOL_TOP, 58, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // kaki (tetap menapak di papan)
  ctx.save();
  ctx.lineCap = "round";
  const hipY = 386 + bob * 0.4;
  const leftFoot = { x: cx - 14 + stride, y: 460 };
  const rightFoot = { x: cx + 14 - stride, y: 460 };
  ctx.strokeStyle = "#172033";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(cx - 11, hipY);
  ctx.lineTo(lerp(cx - 12, leftFoot.x, 0.9), 452);
  ctx.stroke();
  ctx.strokeStyle = "#1f2a44";
  ctx.beginPath();
  ctx.moveTo(cx + 11, hipY);
  ctx.lineTo(lerp(cx + 12, rightFoot.x, 0.9), 452);
  ctx.stroke();
  // sepatu
  for (const [fx, color] of [
    [leftFoot.x - 4, "#0b1226"],
    [rightFoot.x - 4, "#111a33"],
  ] as const) {
    ctx.fillStyle = color;
    roundedRect(ctx, fx - 11, 450, 30, 13, 6);
    ctx.fill();
    ctx.strokeStyle = "rgba(103,232,249,0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx - 7, 461);
    ctx.lineTo(fx + 15, 461);
    ctx.stroke();
  }
  ctx.restore();

  // badan atas (ikut terangkat saat berjalan)
  ctx.save();
  ctx.translate(0, bob);

  // lengan belakang
  const swing = stride * 0.35;
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 23, 322);
  ctx.quadraticCurveTo(cx - 40, 346, cx - 32 - swing, 378);
  ctx.stroke();
  ctx.fillStyle = "#f2c29b";
  ctx.beginPath();
  ctx.arc(cx - 31 - swing, 384, 9, 0, Math.PI * 2);
  ctx.fill();

  // jas laboratorium
  const coat = ctx.createLinearGradient(cx - 36, 306, cx + 32, 430);
  coat.addColorStop(0, "#f1f5f9");
  coat.addColorStop(0.55, "#d6deea");
  coat.addColorStop(1, "#9aa9bf");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(cx - 28, 308);
  ctx.quadraticCurveTo(cx - 38, 336, cx - 30, 392);
  ctx.lineTo(cx - 42, 428);
  ctx.quadraticCurveTo(cx - 2, 438, cx + 36, 428);
  ctx.lineTo(cx + 28, 390);
  ctx.quadraticCurveTo(cx + 36, 340, cx + 24, 308);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(71,85,105,0.45)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // kemeja dalam
  ctx.fillStyle = "#0ea5e9";
  ctx.beginPath();
  ctx.moveTo(cx - 6, 308);
  ctx.lineTo(cx + 12, 308);
  ctx.lineTo(cx + 4, 372);
  ctx.closePath();
  ctx.fill();
  // kerah
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 10, 310);
  ctx.lineTo(cx + 1, 326);
  ctx.lineTo(cx + 10, 310);
  ctx.stroke();
  // saku & kancing
  roundedRect(ctx, cx - 26, 372, 22, 17, 4);
  ctx.strokeStyle = "rgba(71,85,105,0.5)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = "rgba(100,116,139,0.75)";
  // pulpen di saku
  ctx.beginPath();
  ctx.moveTo(cx - 18, 372);
  ctx.lineTo(cx - 18, 364);
  ctx.stroke();
  ctx.fillStyle = "#94a3b8";
  for (const by of [350, 380, 408]) {
    ctx.beginPath();
    ctx.arc(cx + 11, by, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // leher
  ctx.fillStyle = "#efb88f";
  roundedRect(ctx, cx - 3, 292, 16, 22, 6);
  ctx.fill();

  // kepala
  const hx = cx + 6;
  const hy = 264;
  const skin = ctx.createRadialGradient(hx - 8, hy - 12, 4, hx, hy, 38);
  skin.addColorStop(0, "#fde7cf");
  skin.addColorStop(0.68, "#f6c9a4");
  skin.addColorStop(1, "#d99a72");
  // telinga
  ctx.fillStyle = "#eeb58c";
  ctx.beginPath();
  ctx.arc(hx - 27, hy + 4, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 31, 35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(120,72,48,0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // pipi
  ctx.fillStyle = "rgba(244,114,182,0.28)";
  ctx.beginPath();
  ctx.ellipse(hx + 11, hy + 11, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // mata
  const blink = time % 4.2 > 4.05;
  for (const ex of [hx + 5, hx + 20]) {
    if (blink) {
      ctx.strokeStyle = "#1f2937";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - 4, hy - 2);
      ctx.lineTo(ex + 4, hy - 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#1e1b4b";
      ctx.beginPath();
      ctx.ellipse(ex, hy - 2, 3.2, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.arc(ex + 1, hy - 4, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // alis
  ctx.strokeStyle = "#3b2a5a";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(hx + 1, hy - 10);
  ctx.lineTo(hx + 8, hy - 10);
  ctx.moveTo(hx + 17, hy - 10);
  ctx.lineTo(hx + 24, hy - 10);
  ctx.stroke();

  // hidung & senyum
  ctx.strokeStyle = "rgba(154,91,67,0.6)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx + 26, hy + 2);
  ctx.quadraticCurveTo(hx + 30, hy + 8, hx + 25, hy + 9);
  ctx.stroke();
  const smile = touching && controls.genOn ? 0.85 : 0.55;
  ctx.strokeStyle = "#9a5b43";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(hx + 13, hy + 9, 8, 0.15, Math.PI * smile);
  ctx.stroke();

  // rambut: lapisan penutup kepala
  const hairGrad = ctx.createLinearGradient(hx - 36, hy - 42, hx + 22, hy + 8);
  hairGrad.addColorStop(0, "#5b4bd6");
  hairGrad.addColorStop(0.5, "#3a2b8f");
  hairGrad.addColorStop(1, "#1e1a4f");
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 35, 38, 0, Math.PI * 0.94, Math.PI * 1.98);
  ctx.quadraticCurveTo(hx + 4, hy - 15, hx - 34, hy + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(196,181,253,0.4)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 34, 37, 0, Math.PI * 1.12, Math.PI * 1.5);
  ctx.stroke();

  // pendar rambut saat bermuatan
  if (sim.lift > 0.08) {
    const aura = ctx.createRadialGradient(hx - 8, hy - 48, 6, hx - 8, hy - 48, 120);
    aura.addColorStop(0, `rgba(139,92,246,${0.24 * sim.lift})`);
    aura.addColorStop(0.6, `rgba(56,189,248,${0.12 * sim.lift})`);
    aura.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(hx - 8, hy - 48, 120, 0, Math.PI * 2);
    ctx.fill();
  }

  // helai rambut
  for (let index = 0; index < sim.strands.length; index += 1) {
    const strand = sim.strands[index];
    const root = strandRoot(hx, hy, strand.rootDeg);
    const dir = {
      x: Math.cos(strand.angle * DEG),
      y: Math.sin(strand.angle * DEG),
    };
    const length = strand.len * (1 + 0.13 * sim.lift);
    const end = { x: root.x + dir.x * length, y: root.y + dir.y * length };
    const perp = { x: -dir.y, y: dir.x };
    const curlAmount = strand.curl * (0.45 + 0.6 * sim.lift);
    const ctrl = {
      x: root.x + dir.x * length * 0.55 + perp.x * curlAmount,
      y:
        root.y +
        dir.y * length * 0.55 +
        perp.y * curlAmount +
        (1 - sim.lift) * 7,
    };
    ctx.save();
    ctx.strokeStyle = `hsl(${strand.hue} 72% ${strand.lightness + sim.lift * 12}%)`;
    ctx.lineWidth = strand.width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(root.x, root.y);
    ctx.quadraticCurveTo(ctrl.x, ctrl.y, end.x, end.y);
    ctx.stroke();
    ctx.strokeStyle = "rgba(196,181,253,0.4)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(root.x, root.y);
    ctx.quadraticCurveTo(ctrl.x - 1.5, ctrl.y - 1.5, end.x - 1, end.y - 1.5);
    ctx.stroke();
    ctx.restore();

    // tanda + di ujung beberapa helai saat rambut terangkat
    if (sim.lift > 0.32 && index % 4 === 1) {
      const tip = quadraticPoint(root, ctrl, end, 0.92);
      const alpha = clamp((sim.lift - 0.3) * 1.6, 0, 1);
      drawPlus(ctx, tip.x, tip.y, 4, "#fde68a", alpha, 10);
    }
    // akar rambut menyatu dengan kulit kepala
    ctx.fillStyle = "#2b2366";
    ctx.beginPath();
    ctx.arc(root.x, root.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // muatan yang tertinggal di tubuh saat tidak menyentuh kubah
  if (!touching && sim.personQ > 14) {
    const alpha = clamp(sim.personQ / 160, 0, 0.85) * (0.65 + 0.35 * Math.sin(time * 5));
    const spots: ReadonlyArray<readonly [number, number]> = [
      [-26, -34],
      [12, -58],
      [34, -22],
      [-44, 4],
    ];
    spots.forEach(([dx, dy], index) => {
      drawPlus(
        ctx,
        hx + dx + Math.sin(time * 3 + index) * 3,
        hy + dy + Math.cos(time * 2.4 + index) * 3,
        4.4,
        "#a5f3fc",
        alpha,
        10,
      );
    });
  }

  // lengan depan menjangkau kubah
  const shoulder = { x: cx + 21, y: 318 };
  const relaxedHand = { x: cx + 44, y: 368 };
  const touchHand = { x: GX - DOME_R - 2, y: 228 };
  const hand = {
    x: lerp(relaxedHand.x, touchHand.x, reach),
    y: lerp(relaxedHand.y, touchHand.y, reach),
  };
  const dx = hand.x - shoulder.x;
  const dy = hand.y - shoulder.y;
  const segLen = Math.hypot(dx, dy) || 1;
  const normal = { x: -dy / segLen, y: dx / segLen };
  const bend = 8 + 24 * reach;
  const elbow = {
    x: (shoulder.x + hand.x) / 2 + normal.x * bend,
    y: (shoulder.y + hand.y) / 2 + normal.y * bend,
  };
  const wrist = { x: lerp(elbow.x, hand.x, 0.86), y: lerp(elbow.y, hand.y, 0.86) };

  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#dbe4ef";
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(elbow.x, elbow.y);
  ctx.stroke();
  ctx.strokeStyle = "#e8eef6";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(elbow.x, elbow.y);
  ctx.lineTo(wrist.x, wrist.y);
  ctx.stroke();
  ctx.strokeStyle = "rgba(71,85,105,0.35)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y - 7);
  ctx.lineTo(elbow.x, elbow.y - 6);
  ctx.lineTo(wrist.x, wrist.y - 5.5);
  ctx.stroke();
  // tangan
  ctx.fillStyle = "#f4c69f";
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(120,72,48,0.35)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawContactEffects(
  ctx: CanvasRenderingContext2D,
  sim: HumanSim,
  controls: HumanControls,
  time: number,
) {
  const touching = controls.closeTarget && sim.charT >= 0.985;
  const contact = { x: GX - DOME_R - 1, y: 228 };
  const eased = smoothstep(sim.charT);
  const cx = lerp(CHAR_FAR_X, CHAR_TOUCH_X, eased);

  if (touching) {
    // kilat & pendar di titik sentuh
    const active = controls.genOn ? 1 : 0.35;
    const flicker = 0.65 + 0.35 * Math.sin(time * 23);
    const glow = ctx.createRadialGradient(contact.x, contact.y, 2, contact.x, contact.y, 46);
    glow.addColorStop(0, `rgba(165,243,252,${0.55 * active * flicker})`);
    glow.addColorStop(0.5, `rgba(56,189,248,${0.28 * active * flicker})`);
    glow.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(contact.x, contact.y, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = "#e0f2fe";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const slice = Math.floor(time * 18);
    for (let i = 0; i < 4; i += 1) {
      const seed = slice * 5 + i * 13;
      const angle = (-150 + i * 36 + Math.sin(seed) * 14) * DEG;
      const length = (14 + Math.abs(Math.sin(seed * 1.7)) * 16) * active;
      const p1 = {
        x: contact.x + Math.cos(angle) * length * 0.5 + Math.sin(seed * 2.3) * 5,
        y: contact.y + Math.sin(angle) * length * 0.5 + Math.cos(seed * 1.9) * 5,
      };
      const p2 = {
        x: contact.x + Math.cos(angle + 0.2) * length,
        y: contact.y + Math.sin(angle + 0.2) * length,
      };
      ctx.beginPath();
      ctx.moveTo(contact.x, contact.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();

    // partikel muatan mengalir dari kubah ke tubuh
    if (controls.genOn) {
      const p0 = { x: contact.x - 2, y: contact.y - 2 };
      const p1 = { x: 540, y: 268 };
      const p2 = { x: cx + 40, y: 338 };
      const p3 = { x: cx + 2, y: 284 };
      for (let i = 0; i < 6; i += 1) {
        const p = (time * 0.72 + i / 6) % 1;
        const pt = cubicPoint(p0, p1, p2, p3, p);
        const alpha = Math.sin(Math.PI * p) * 0.9;
        drawPlus(ctx, pt.x, pt.y, 4.2 + alpha * 1.2, "#fde68a", alpha, 12);
      }
    }
  }

  // percikan kecil saat karakter mendekat (sebelum menyentuh)
  if (!touching && controls.genOn && sim.charT > 0.75) {
    const proximity = (sim.charT - 0.75) / 0.235;
    const handX = lerp(CHAR_FAR_X, CHAR_TOUCH_X, eased) + 110;
    if (handX < GX - DOME_R - 4) {
      ctx.save();
      ctx.globalAlpha = clamp(proximity, 0, 1) * (0.4 + 0.6 * Math.abs(Math.sin(time * 14)));
      ctx.strokeStyle = "#a5f3fc";
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 10;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(handX, 232);
      ctx.lineTo(lerp(handX, GX - DOME_R, 0.4), 224);
      ctx.lineTo(lerp(handX, GX - DOME_R, 0.72), 236);
      ctx.lineTo(GX - DOME_R - 2, 228);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawHumanScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sim: HumanSim,
  controls: HumanControls,
  time: number,
) {
  drawDarkBackdrop(ctx, width, height, {
    glowA: {
      x: width * 0.72,
      y: height * 0.3,
      r: Math.max(width, height) * 0.6,
      color: "rgba(56,189,248,0.16)",
    },
    glowB: {
      x: width * 0.18,
      y: height * 0.34,
      r: Math.max(width, height) * 0.55,
      color: "rgba(139,92,246,0.18)",
    },
    glowC: {
      x: width * 0.5,
      y: height * 1.02,
      r: Math.max(width, height) * 0.55,
      color: "rgba(34,211,238,0.08)",
    },
  });

  const stage = fitBottomStage(width, height, STAGE_W, STAGE_H);
  ctx.save();
  ctx.translate(stage.offsetX, stage.offsetY);
  ctx.scale(stage.scale, stage.scale);

  drawStars(ctx, STARS, time);

  // berkas cahaya vertikal
  for (const [x, tint] of [
    [164, "rgba(139,92,246,0.09)"],
    [452, "rgba(56,189,248,0.07)"],
    [744, "rgba(56,189,248,0.08)"],
  ] as const) {
    const beam = ctx.createLinearGradient(x, 0, x, FLOOR_Y);
    beam.addColorStop(0, tint);
    beam.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 14, 0);
    ctx.lineTo(x + 14, 0);
    ctx.lineTo(x + 52, FLOOR_Y);
    ctx.lineTo(x - 52, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }

  // lantai
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, STAGE_H);
  floor.addColorStop(0, "rgba(15,23,55,0.92)");
  floor.addColorStop(1, "rgba(4,7,18,0.98)");
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, STAGE_W, STAGE_H - FLOOR_Y);

  ctx.save();
  ctx.strokeStyle = "rgba(103,232,249,0.12)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= 10; i += 1) {
    const bottomX = i * 90;
    const topX = 450 + (bottomX - 450) * 0.64;
    ctx.beginPath();
    ctx.moveTo(topX, FLOOR_Y);
    ctx.lineTo(bottomX, STAGE_H);
    ctx.stroke();
  }
  for (const y of [506, 530, 556]) {
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE_W, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = "rgba(103,232,249,0.4)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(STAGE_W, FLOOR_Y);
  ctx.stroke();

  // cincin hologram di lantai
  const ringPulse = 0.55 + 0.45 * Math.sin(time * 2.4);
  ctx.save();
  ctx.strokeStyle = `rgba(103,232,249,${0.2 + 0.14 * sim.domeLift})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(GX, FLOOR_Y + 3, 118, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([6, 8]);
  ctx.lineDashOffset = -time * 12;
  ctx.beginPath();
  ctx.ellipse(GX, FLOOR_Y + 3, 140, 19, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = `rgba(167,139,250,${0.22 + 0.1 * ringPulse})`;
  ctx.beginPath();
  ctx.ellipse(350, FLOOR_Y + 6, 150, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  drawGenerator(ctx, sim, controls, time);
  drawCharacter(ctx, sim, controls, time);
  drawContactEffects(ctx, sim, controls, time);

  ctx.restore();
}

/* ------------------------------------------------------------------ */
/*  Helper UI                                                          */
/* ------------------------------------------------------------------ */

function formatExcessElectrons(chargeNc: number) {
  const billions = chargeNc * 6.2415;
  if (billions >= 1000) {
    return `${(billions / 1000).toLocaleString("id-ID", {
      maximumFractionDigits: 2,
    })} triliun`;
  }
  return `${billions.toLocaleString("id-ID", {
    maximumFractionDigits: 1,
  })} miliar`;
}

export function HumanStaticLab() {
  const [intensity, setIntensity] = useState(70);
  const [running, setRunning] = useState(false);
  const [closeTarget, setCloseTarget] = useState(false);
  const [ui, setUi] = useState<HumanUi>(INITIAL_UI);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<HumanSim | null>(null);
  if (!simRef.current) simRef.current = createSim();
  const controlsRef = useRef<HumanControls>({
    genOn: false,
    closeTarget: false,
    intensity: 0.7,
  });

  const persist = () => {
    const sim = simRef.current;
    if (!sim) return;
    updateLabProgress("human", (current) => ({
      runs: current?.runs ?? 0,
      maxLift: Math.min(1, Math.max(current?.maxLift ?? 0, sim.maxLiftSaved, sim.lift)),
      lastCharge: Math.round(sim.personQ),
    }));
  };

  // Loop animasi utama
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();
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
      const dt = Math.min(0.04, Math.max(0.001, (now - last) / 1000));
      last = now;
      const sim = simRef.current;
      if (sim) {
        updateHumanSim(sim, controlsRef.current, dt, now / 1000, setUi);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssW, cssH);
        drawHumanScene(ctx, cssW, cssH, sim, controlsRef.current, now / 1000);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  // Simpan progres saat keluar dari lab
  useEffect(
    () => () => {
      const sim = simRef.current;
      if (!sim) return;
      updateLabProgress("human", (current) => ({
        runs: current?.runs ?? 0,
        maxLift: Math.min(1, Math.max(current?.maxLift ?? 0, sim.maxLiftSaved, sim.lift)),
        lastCharge: Math.round(sim.personQ),
      }));
    },
    [],
  );

  const startExperiment = () => {
    if (controlsRef.current.genOn) return;
    controlsRef.current.genOn = true;
    controlsRef.current.closeTarget = true;
    setRunning(true);
    setCloseTarget(true);
    const sim = simRef.current;
    updateLabProgress("human", (current) => ({
      runs: (current?.runs ?? 0) + 1,
      maxLift: Math.min(
        1,
        Math.max(current?.maxLift ?? 0, sim?.maxLiftSaved ?? 0, sim?.lift ?? 0),
      ),
      lastCharge: Math.round(sim?.personQ ?? 0),
    }));
  };

  const stopExperiment = () => {
    if (!controlsRef.current.genOn) return;
    controlsRef.current.genOn = false;
    setRunning(false);
    persist();
  };

  const resetExperiment = () => {
    persist();
    controlsRef.current.genOn = false;
    controlsRef.current.closeTarget = false;
    setRunning(false);
    setCloseTarget(false);
    const fresh = createSim();
    fresh.lastSavedLift = fresh.lift;
    simRef.current = fresh;
    setUi(INITIAL_UI);
  };

  const toggleApproach = () => {
    const next = !controlsRef.current.closeTarget;
    controlsRef.current.closeTarget = next;
    setCloseTarget(next);
  };

  const changeIntensity = (value: number) => {
    const next = clamp(value, 0, 100);
    setIntensity(next);
    controlsRef.current.intensity = next / 100;
  };

  const percent = Math.round(ui.lift * 100);
  const charge = Math.round(ui.charge);
  const phaseMeta = PHASE_META[ui.phase];
  const targetCharge = Math.round((MAX_CHARGE_NC * intensity) / 100);
  const trendIcon =
    ui.trend === 1 ? (
      <ArrowUp size={12} />
    ) : ui.trend === -1 ? (
      <ArrowDown size={12} />
    ) : (
      <Minus size={12} />
    );
  const trendText =
    ui.trend === 1 ? "Rambut naik" : ui.trend === -1 ? "Rambut turun" : "Stabil";
  const trendColor =
    ui.trend === 1
      ? "text-emerald-300"
      : ui.trend === -1
        ? "text-amber-300"
        : "text-slate-400";

  const observation =
    ui.charge >= 5
      ? `Muatan tubuh ${charge} nC setara dengan kekurangan sekitar ${formatExcessElectrons(ui.charge)} elektron. Rambut terangkat ${percent}% — makin besar intensitas, makin banyak muatan yang berkumpul dan makin kuat gaya tolak antarhelainya.`
      : ui.lift > 0.02
        ? `Sisa muatan tubuh masih sekitar ${charge} nC; rambut perlahan turun dari ${percent}% menuju posisi semula karena muatan meresap.`
        : "Belum ada muatan yang terkumpul di tubuh. Tekan Mulai, lalu amati bagaimana rambut terangkat seiring bertambahnya muatan.";

  return (
    <div id="lab-human" data-lab-view="human">
      <LabInstructions steps={STEPS} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0">
          <div
            ref={wrapRef}
            className="lab-canvas-shell aspect-[5/4] sm:aspect-[16/10]"
          >
            <canvas
              ref={canvasRef}
              className="lab-stage-canvas"
              role="img"
              aria-label={`Lab Human Static Lab: karakter ${
                ui.touching ? "menyentuh kubah generator" : "berada di dekat generator Van de Graaff"
              }. Muatan tubuh ${charge} nano-coulomb, rambut terangkat ${percent} persen.`}
            />
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
              <span
                className="inline-flex max-w-[64%] items-center gap-2 rounded-full border border-white/10 bg-[#050816]/80 px-3 py-1.5 text-[10.5px] font-bold text-slate-100 backdrop-blur"
                data-testid="human-phase"
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${phaseMeta.dot}`} />
                <span className="truncate">{phaseMeta.label}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cyan-300/20 bg-[#050816]/80 px-3 py-1.5 font-mono text-[10.5px] font-bold text-cyan-100 backdrop-blur">
                <Zap size={11} className="text-cyan-300" />
                {charge} nC
              </span>
            </div>
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
              <span className="rounded-full border border-white/10 bg-[#050816]/70 px-2.5 py-1 text-[10px] font-semibold text-slate-300 backdrop-blur">
                Van de Graaff · konduksi muatan
              </span>
              <span className="rounded-full border border-violet-300/20 bg-[#050816]/70 px-2.5 py-1 text-[10px] font-bold text-violet-200 backdrop-blur">
                {closeTarget ? "Karakter di dekat kubah" : "Karakter di bangku isolator"}
              </span>
            </div>
          </div>

          <div className="mt-3 hidden items-center gap-2 text-[11px] text-slate-400 sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> Muatan +
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-300" /> Tolakan antarhelai
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" /> Bangku isolator
            </span>
          </div>
        </div>

        <aside className="min-w-0 space-y-4">
          <section className="lab-panel p-4 sm:p-5" aria-label="Kontrol eksperimen">
            <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-cyan-300">
              <SlidersHorizontal size={13} />
              Kontrol Eksperimen
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="human-intensity"
                  className="text-xs font-bold text-slate-100"
                >
                  Intensitas muatan
                </label>
                <span className="font-mono text-xs font-bold text-cyan-300">
                  {intensity}%
                </span>
              </div>
              <input
                id="human-intensity"
                type="range"
                min={0}
                max={100}
                step={1}
                value={intensity}
                onChange={(event) => changeIntensity(Number(event.target.value))}
                className="lab-range mt-1.5"
                style={
                  {
                    "--range-accent": "#22d3ee",
                    "--range-fill": `${intensity}%`,
                  } as CSSProperties
                }
                aria-label="Intensitas muatan generator"
                aria-valuetext={`${intensity} persen, target ${targetCharge} nano-coulomb`}
              />
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Target muatan kubah:{" "}
                <span className="font-mono font-bold text-slate-200">
                  {targetCharge} nC
                </span>
                . Naikkan intensitas untuk rambut yang lebih tegak.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={startExperiment}
                disabled={running}
                data-testid="human-start"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-2 text-xs font-extrabold text-slate-950 shadow-[0_10px_24px_-12px_rgba(34,211,238,0.9)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Play size={13} />
                Mulai
              </button>
              <button
                type="button"
                onClick={stopExperiment}
                disabled={!running}
                data-testid="human-stop"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2 text-xs font-bold text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Square size={12} />
                Hentikan
              </button>
              <button
                type="button"
                onClick={resetExperiment}
                data-testid="human-reset"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2 text-xs font-bold text-slate-100 transition hover:bg-white/10"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>

            <button
              type="button"
              onClick={toggleApproach}
              data-testid="human-touch"
              className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-violet-300/25 bg-violet-400/10 text-xs font-bold text-violet-100 transition hover:bg-violet-400/15"
            >
              <Hand size={14} className="text-violet-300" />
              {closeTarget ? "Jauhkan dari generator" : "Dekatkan ke generator"}
            </button>
          </section>

          <section className="lab-panel p-4 sm:p-5" aria-label="Pembacaan langsung">
            <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-cyan-300">
              <Gauge size={13} />
              Pembacaan Langsung
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="lab-panel-soft p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-400">
                  Muatan tubuh
                </p>
                <p
                  className="mt-1 font-mono text-xl font-extrabold text-cyan-200"
                  data-testid="human-charge"
                >
                  {charge}
                  <span className="ml-1 text-[11px] font-bold text-slate-400">nC</span>
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-[width] duration-150"
                    style={{ width: `${clamp((ui.charge / MAX_CHARGE_NC) * 100, 0, 100)}%` }}
                  />
                </div>
              </div>
              <div className="lab-panel-soft p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-400">
                  Rambut terangkat
                </p>
                <p
                  className="mt-1 font-mono text-xl font-extrabold text-violet-200"
                  data-testid="human-hair"
                >
                  {percent}
                  <span className="text-[11px] font-bold text-slate-400">%</span>
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 transition-[width] duration-150"
                    style={{ width: `${clamp(percent, 0, 100)}%` }}
                  />
                </div>
              </div>
            </div>
            <p
              className={`mt-3 flex items-center gap-1.5 text-[11px] font-bold ${trendColor}`}
              data-testid="human-trend"
            >
              {trendIcon}
              {trendText}
              <span className="ml-auto font-normal text-slate-500">
                kubah {Math.round(ui.domeCharge)} nC
              </span>
            </p>
            <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
              {phaseMeta.text}
            </p>
          </section>
        </aside>
      </div>

      <ScienceSection
        paragraphs={[
          "Generator Van de Graaff memindahkan muatan listrik secara terus-menerus ke kubah logam melalui sabuk bermuatan. Saat karakter menyentuh kubah, muatan berpindah ke tubuh dan rambut melalui kontak langsung (konduksi).",
          "Rambut tersusun dari helai-helai tipis yang mudah terisi muatan. Setiap helai menerima muatan sejenis, sehingga muncul gaya Coulomb di antara helai-helai itu. Karena muatan sejenis saling menolak, helai rambut berusaha saling menjauh dan mengangkat diri ke segala arah — termasuk ke atas.",
          "Makin besar muatan (Q) atau makin kecil jarak antarhelai (r), makin kuat gaya tolaknya. Itulah sebabnya rambut makin tegak saat intensitas generator dinaikkan. Ketika generator dimatikan atau karakter menyentuh benda lain, muatan meresap dan rambut perlahan kembali jatuh.",
        ]}
        points={[
          {
            title: "Konduksi",
            text: "Muatan pindah saat kubah dan tubuh bersentuhan; tidak perlu ada percikan besar.",
          },
          {
            title: "Muatan sejenis tolak-menolak",
            text: "Semua helai rambut menerima muatan bertanda sama, sehingga saling mendorong menjauh dari kepala.",
          },
          {
            title: "Ujung rambut rapat",
            text: "Muatan cenderung berkumpul di bagian yang runcing, sehingga ujung rambut merasakan gaya tolak paling kuat.",
          },
          {
            title: "Bangku isolator",
            text: "Karakter berdiri di atas bahan isolator agar muatan tidak langsung bocor ke lantai.",
          },
        ]}
        formulas={[
          { label: "Gaya Coulomb antarhelai rambut", tex: "F = k\\,\\frac{|q_1 q_2|}{r^2}" },
          {
            label: "Muatan terbagi saat bersentuhan",
            tex: "Q_{\\text{total}} = Q_{\\text{kubah}} + Q_{\\text{tubuh}}",
          },
        ]}
        observation={observation}
      />
    </div>
  );
}
