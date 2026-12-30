import {
  electricForceOn,
  type Charge,
  type FieldLine,
  type Point,
} from "@/lib/physics";
import {
  createProjector,
  type Camera,
  type Projector,
} from "@/lib/projection3d";
import { clamp, formatSci } from "@/lib/utils";
import {
  drawArrowHead,
  drawDarkBackdrop,
  roundedRect,
} from "./lab-canvas-utils";

/* Dunia fisika: x ∈ [0, 36] cm, y ∈ [0, 22] cm. Pusat dunia 3D di (18, 11). */
export const WORLD_W = 36;
export const WORLD_H = 22;
export const HALF_W = WORLD_W / 2;
export const HALF_Z = WORLD_H / 2;
export const CHARGE_LIFT = 3.3;
export const SENSOR_LIFT = 2.7;

const POS_RGB = "251,113,133";
const NEG_RGB = "56,189,248";
const SENSOR_RGB = "34,211,238";
const FORCE_COLOR = "#fb923c";
const FONT = "ui-sans-serif, system-ui, 'Plus Jakarta Sans', sans-serif";

export type Ripple = {
  /** Koordinat fisika (cm). */
  x: number;
  y: number;
  start: number;
  /** Format "r,g,b" agar bisa diberi alpha. */
  color: string;
};

export type FieldRenderState = {
  charges: Charge[];
  sensor: Point;
  selectedId: string | null;
  lines: FieldLine[];
  camera: Camera;
  time: number;
  showLines: boolean;
  showForces: boolean;
  /** Muatan yang sedang diseret / baru dilepas untuk menyorot interaksi. */
  activeId: string | null;
  ripples: Ripple[];
};

export type ChargeScreen = {
  base: { x: number; y: number; scale: number };
  top: { x: number; y: number; scale: number };
  radius: number;
};

export function chargeScreenInfo(
  proj: Projector,
  charge: Charge,
): ChargeScreen {
  const base = proj.project(charge.x - HALF_W, 0, charge.y - HALF_Z);
  const top = proj.project(charge.x - HALF_W, CHARGE_LIFT, charge.y - HALF_Z);
  const radius = Math.max(12, (1.18 + Math.abs(charge.q) * 0.042) * top.scale);
  return { base, top, radius };
}

export function sortChargesByDepth(
  proj: Projector,
  charges: Charge[],
): Charge[] {
  return [...charges].sort((a, b) => {
    const ya = proj.project(a.x - HALF_W, CHARGE_LIFT, a.y - HALF_Z).y;
    const yb = proj.project(b.x - HALF_W, CHARGE_LIFT, b.y - HALF_Z).y;
    return ya - yb;
  });
}

export function fieldArrowLengthCm(magnitude: number) {
  if (magnitude <= 0.01) return 0;
  return clamp(2.4 + 2.3 * Math.log10(1 + magnitude / 1000), 2.6, 10);
}

export function forceArrowLengthCm(magnitude: number) {
  if (magnitude <= 1e-9) return 0;
  return clamp(1.6 + 2.4 * Math.log10(1 + magnitude), 1.8, 8.5);
}

/** Label ramping untuk nilai q, mis. "+6 µC" atau "−2,5 µC". */
export function formatMicro(q: number) {
  const abs = Math.round(Math.abs(q) * 10) / 10;
  const text = abs.toLocaleString("id-ID", {
    maximumFractionDigits: 1,
    minimumFractionDigits: abs % 1 === 0 ? 0 : 1,
  });
  return `${q >= 0 ? "+" : "−"}${text} µC`;
}

/** Ringkas nilai besar agar muat di pil kecil pada kanvas. */
function canvasSci(value: number, digits = 2) {
  if (!Number.isFinite(value) || value === 0) return "0";
  if (Math.abs(value) >= 0.01 && Math.abs(value) < 10000) {
    return value.toLocaleString("id-ID", { maximumFractionDigits: digits });
  }
  return formatSci(value, 1).replace("×", "x");
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    width: number;
    background?: string;
    border?: string;
    color?: string;
    font?: string;
    paddingX?: number;
    height?: number;
  },
) {
  const font = options.font ?? `700 11px ${FONT}`;
  const paddingX = options.paddingX ?? 7;
  const height = options.height ?? 20;
  ctx.save();
  ctx.font = font;
  const textWidth = ctx.measureText(text).width;
  const boxW = textWidth + paddingX * 2;
  const clampedX = clamp(x - boxW / 2, 4, options.width - boxW - 4);
  const top = y - height / 2;
  roundedRect(ctx, clampedX, top, boxW, height, height / 2);
  ctx.fillStyle = options.background ?? "rgba(5,8,22,0.86)";
  ctx.fill();
  if (options.border) {
    ctx.strokeStyle = options.border;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = options.color ?? "#f8fafc";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, clampedX + boxW / 2, top + height / 2 + 0.5);
  ctx.restore();
}

function planeCirclePath(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  cxCm: number,
  cyCm: number,
  radiusCm: number,
  segments = 30,
) {
  ctx.beginPath();
  for (let i = 0; i <= segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    const p = proj.project(
      cxCm - HALF_W + Math.cos(angle) * radiusCm,
      0,
      cyCm - HALF_Z + Math.sin(angle) * radiusCm,
    );
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
}

type Vec3 = { x: number; y: number; z: number };

function drawWorldArrow(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  from: Vec3,
  to: Vec3,
  color: string,
  width: number,
  head: number,
) {
  const a = proj.project(from.x, from.y, from.z);
  const b = proj.project(to.x, to.y, to.z);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 3) return;
  const angle = Math.atan2(dy, dx);
  const shaftEnd = {
    x: b.x - Math.cos(angle) * head * 0.78,
    y: b.y - Math.sin(angle) * head * 0.78,
  };
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(2,6,23,0.6)";
  ctx.lineWidth = width + 3.6;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(shaftEnd.x, shaftEnd.y);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(shaftEnd.x, shaftEnd.y);
  ctx.stroke();
  ctx.fillStyle = color;
  drawArrowHead(ctx, b.x, b.y, angle, head);
  ctx.restore();
}

function drawFloor(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  time: number,
  width: number,
  height: number,
) {
  const corners = [
    proj.project(-HALF_W, 0, -HALF_Z),
    proj.project(HALF_W, 0, -HALF_Z),
    proj.project(HALF_W, 0, HALF_Z),
    proj.project(-HALF_W, 0, HALF_Z),
  ];

  // Bidang lantai
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(corners[0].x, corners[0].y);
  for (let i = 1; i < 4; i += 1) ctx.lineTo(corners[i].x, corners[i].y);
  ctx.closePath();
  const topY = Math.min(...corners.map((c) => c.y));
  const bottomY = Math.max(...corners.map((c) => c.y));
  const floorGrad = ctx.createLinearGradient(0, topY, 0, bottomY);
  floorGrad.addColorStop(0, "rgba(22,32,78,0.72)");
  floorGrad.addColorStop(0.55, "rgba(11,18,48,0.68)");
  floorGrad.addColorStop(1, "rgba(4,8,24,0.82)");
  ctx.fillStyle = floorGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(103,232,249,0.42)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Garis kisi
  ctx.beginPath();
  for (let x = -HALF_W + 3; x < HALF_W; x += 3) {
    const a = proj.project(x, 0, -HALF_Z);
    const b = proj.project(x, 0, HALF_Z);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  for (let z = -HALF_Z + 2; z < HALF_Z; z += 2) {
    const a = proj.project(-HALF_W, 0, z);
    const b = proj.project(HALF_W, 0, z);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  ctx.strokeStyle = "rgba(125,211,252,0.11)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Sumbu tengah
  ctx.beginPath();
  const ax0 = proj.project(0, 0, -HALF_Z);
  const ax1 = proj.project(0, 0, HALF_Z);
  const az0 = proj.project(-HALF_W, 0, 0);
  const az1 = proj.project(HALF_W, 0, 0);
  ctx.moveTo(ax0.x, ax0.y);
  ctx.lineTo(ax1.x, ax1.y);
  ctx.moveTo(az0.x, az0.y);
  ctx.lineTo(az1.x, az1.y);
  ctx.strokeStyle = "rgba(125,211,252,0.22)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Cincin hologram
  ctx.setLineDash([6, 8]);
  ctx.lineDashOffset = -time * 9;
  ctx.strokeStyle = "rgba(167,139,250,0.24)";
  ctx.lineWidth = 1.3;
  planeCirclePath(ctx, proj, HALF_W, HALF_Z, 6.4, 40);
  ctx.stroke();
  ctx.lineDashOffset = time * 7;
  ctx.strokeStyle = "rgba(103,232,249,0.18)";
  planeCirclePath(ctx, proj, HALF_W, HALF_Z, 11.2, 48);
  ctx.stroke();
  ctx.setLineDash([]);

  // Label sumbu
  ctx.fillStyle = "rgba(148,163,184,0.62)";
  ctx.font = `700 10px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const xLabel = proj.project(HALF_W + 1.2, 0, 0);
  const zLabel = proj.project(0, 0, HALF_Z + 1.4);
  if (xLabel.x < width - 12) ctx.fillText("x", clamp(xLabel.x, 8, width - 8), clamp(xLabel.y, 8, height - 8));
  if (zLabel.y < height - 6) ctx.fillText("y", clamp(zLabel.x, 8, width - 8), clamp(zLabel.y, 8, height - 8));
  ctx.restore();
}

function drawFieldLines(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  lines: FieldLine[],
  time: number,
) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const paths: Path2D[] = [];
  for (const line of lines) {
    if (line.points.length < 3) continue;
    const path = new Path2D();
    for (let i = 0; i < line.points.length; i += 1) {
      const p = line.points[i];
      const s = proj.project(p.x - HALF_W, 0.04, p.y - HALF_Z);
      if (i === 0) path.moveTo(s.x, s.y);
      else path.lineTo(s.x, s.y);
    }
    paths.push(path);
  }

  // Lapisan pendar lebar
  ctx.strokeStyle = "rgba(56,189,248,0.1)";
  ctx.lineWidth = 4.6;
  for (const path of paths) ctx.stroke(path);
  // Garis inti
  ctx.strokeStyle = "rgba(147,197,253,0.58)";
  ctx.lineWidth = 1.3;
  for (const path of paths) ctx.stroke(path);

  // Panah kecil yang mengalir mengikuti arah medan
  const speedIdx = 3.1 / 0.24;
  lines.forEach((line, lineIndex) => {
    const points = line.points;
    const len = points.length;
    if (len < 6) return;
    const cycle = len - 1;
    const base = (time * speedIdx + lineIndex * 17.31) % cycle;
    const k = Math.floor(base);
    const t = base - k;
    const dir = line.forward ? 1 : -1;
    const iA = dir === 1 ? k : len - 1 - k;
    const iB = clamp(iA + dir, 0, len - 1);
    const a = points[iA];
    const b = points[iB];
    const wx = a.x + (b.x - a.x) * t;
    const wy = a.y + (b.y - a.y) * t;
    const s = proj.project(wx - HALF_W, 0.06, wy - HALF_Z);
    const sa = proj.project(a.x - HALF_W, 0.06, a.y - HALF_Z);
    const sb = proj.project(b.x - HALF_W, 0.06, b.y - HALF_Z);
    const angle = Math.atan2(sb.y - sa.y, sb.x - sa.x);

    const halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 9);
    halo.addColorStop(0, "rgba(165,243,252,0.36)");
    halo.addColorStop(1, "rgba(165,243,252,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(240,249,255,0.96)";
    drawArrowHead(ctx, s.x, s.y, angle, 6.4);
  });
  ctx.restore();
}

function drawRipples(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  ripples: Ripple[],
  time: number,
) {
  ctx.save();
  for (const ripple of ripples) {
    const age = time - ripple.start;
    if (age < 0 || age > 0.9) continue;
    const fade = 1 - age / 0.9;
    const radius = 0.9 + age * 5.4;
    ctx.globalAlpha = fade * 0.62;
    ctx.strokeStyle = `rgb(${ripple.color})`;
    ctx.lineWidth = 1.4 + fade * 1.4;
    planeCirclePath(ctx, proj, ripple.x, ripple.y, radius, 28);
    ctx.stroke();
    ctx.globalAlpha = fade * 0.25;
    ctx.lineWidth = 1;
    planeCirclePath(ctx, proj, ripple.x, ripple.y, radius * 0.62, 24);
    ctx.stroke();
  }
  ctx.restore();
}

function drawInteractionLines(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  charges: Charge[],
  activeId: string,
  width: number,
) {
  const active = charges.find((charge) => charge.id === activeId);
  if (!active) return;
  const from = proj.project(active.x - HALF_W, 0.08, active.y - HALF_Z);
  ctx.save();
  ctx.lineCap = "round";
  for (const other of charges) {
    if (other.id === active.id) continue;
    const to = proj.project(other.x - HALF_W, 0.08, other.y - HALF_Z);
    const distance = Math.hypot(other.x - active.x, other.y - active.y);
    const repel = active.q * other.q > 0;
    const color = repel ? "rgba(251,113,133,0.82)" : "rgba(52,211,153,0.85)";
    ctx.setLineDash([5, 6]);
    ctx.lineDashOffset = -performance.now() / 60;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
    if (distance > 1.5) {
      const mx = (from.x + to.x) / 2;
      const my = (from.y + to.y) / 2 - 4;
      drawPill(
        ctx,
        `${repel ? "TOLAK" : "TARIK"} · ${distance.toFixed(1).replace(".", ",")} cm`,
        mx,
        my,
        {
          width,
          background: "rgba(5,8,22,0.9)",
          border: repel ? "rgba(251,113,133,0.55)" : "rgba(52,211,153,0.55)",
          color: repel ? "#fecdd3" : "#a7f3d0",
          font: `700 10px ${FONT}`,
          height: 18,
          paddingX: 6,
        },
      );
    }
  }
  ctx.restore();
}

function drawSensor(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  state: FieldRenderState,
  width: number,
  field: { ex: number; ey: number; magnitude: number },
) {
  const { sensor, time } = state;
  const base = proj.project(sensor.x - HALF_W, 0, sensor.y - HALF_Z);
  const top = proj.project(sensor.x - HALF_W, SENSOR_LIFT, sensor.y - HALF_Z);
  const pulse = 0.5 + 0.5 * Math.sin(time * 3);

  ctx.save();
  // cincin titik ukur di lantai
  ctx.setLineDash([5, 6]);
  ctx.lineDashOffset = -time * 14;
  ctx.strokeStyle = `rgba(${SENSOR_RGB},${0.52 + 0.25 * pulse})`;
  ctx.lineWidth = 1.7;
  planeCirclePath(ctx, proj, sensor.x, sensor.y, 1.55 + 0.18 * pulse, 26);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = `rgba(${SENSOR_RGB},0.22)`;
  ctx.beginPath();
  ctx.arc(base.x, base.y, 4, 0, Math.PI * 2);
  ctx.fill();

  // tiang probe
  const grad = ctx.createLinearGradient(base.x, base.y, top.x, top.y);
  grad.addColorStop(0, "rgba(34,211,238,0.15)");
  grad.addColorStop(1, "rgba(34,211,238,0.85)");
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(top.x, top.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // vektor medan listrik di titik sensor
  if (field.magnitude > 0.01) {
    const len = fieldArrowLengthCm(field.magnitude);
    const ux = field.ex / field.magnitude;
    const uy = field.ey / field.magnitude;
    const from: Vec3 = {
      x: sensor.x - HALF_W,
      y: SENSOR_LIFT,
      z: sensor.y - HALF_Z,
    };
    const to: Vec3 = {
      x: from.x + ux * len,
      y: SENSOR_LIFT,
      z: from.z + uy * len,
    };
    drawWorldArrow(ctx, proj, from, to, "#22d3ee", 3.4, 10);
    const tip = proj.project(to.x, to.y, to.z);
    drawPill(ctx, "E", tip.x + 14, tip.y - 12, {
      width,
      background: "rgba(8,47,73,0.92)",
      border: "rgba(34,211,238,0.65)",
      color: "#cffafe",
      font: `800 11px ${FONT}`,
      height: 18,
      paddingX: 6,
    });
  }

  // probe berlian
  ctx.save();
  ctx.translate(top.x, top.y);
  ctx.rotate(Math.PI / 4);
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#0e7490";
  roundedRect(ctx, -6, -6, 12, 12, 2.5);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#cffafe";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  drawPill(ctx, "SENSOR", top.x, top.y - 21, {
    width,
    background: "rgba(5,8,22,0.88)",
    border: "rgba(34,211,238,0.45)",
    color: "#a5f3fc",
    font: `800 9.5px ${FONT}`,
    height: 17,
    paddingX: 6,
  });
  ctx.restore();
}

function drawCharge(
  ctx: CanvasRenderingContext2D,
  proj: Projector,
  charge: Charge,
  charges: Charge[],
  state: FieldRenderState,
  width: number,
  height: number,
) {
  const { top, base, radius: r } = chargeScreenInfo(proj, charge);
  const positive = charge.q >= 0;
  const rgb = positive ? POS_RGB : NEG_RGB;
  const selected = charge.id === state.selectedId;
  const force = state.showForces
    ? electricForceOn(charge, charges)
    : null;

  ctx.save();

  // pendar di lantai
  const haloR = r * 3.3;
  ctx.save();
  ctx.translate(base.x, base.y);
  ctx.scale(1, 0.5);
  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, haloR);
  halo.addColorStop(0, `rgba(${rgb},${selected ? 0.5 : 0.36})`);
  halo.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // cincin pilihan di lantai
  if (selected) {
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -state.time * 16;
    ctx.strokeStyle = "rgba(253,224,71,0.9)";
    ctx.lineWidth = 1.8;
    planeCirclePath(ctx, proj, charge.x, charge.y, 1.75 + 0.42 * (1.18 + Math.abs(charge.q) * 0.042), 26);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // tiang cahaya
  const stem = ctx.createLinearGradient(base.x, base.y, top.x, top.y);
  stem.addColorStop(0, `rgba(${rgb},0.12)`);
  stem.addColorStop(1, `rgba(${rgb},0.62)`);
  ctx.strokeStyle = stem;
  ctx.lineWidth = 2;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(top.x, top.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // bola muatan
  const sphere = ctx.createRadialGradient(
    top.x - r * 0.34,
    top.y - r * 0.38,
    r * 0.12,
    top.x,
    top.y,
    r * 1.06,
  );
  if (positive) {
    sphere.addColorStop(0, "#fff1f2");
    sphere.addColorStop(0.26, "#fda4af");
    sphere.addColorStop(0.62, "#f43f5e");
    sphere.addColorStop(1, "#7f1d3a");
  } else {
    sphere.addColorStop(0, "#eff6ff");
    sphere.addColorStop(0.26, "#7dd3fc");
    sphere.addColorStop(0.62, "#0ea5e9");
    sphere.addColorStop(1, "#0c3b66");
  }
  if (selected) {
    ctx.shadowColor = positive ? "rgba(251,113,133,0.85)" : "rgba(56,189,248,0.85)";
    ctx.shadowBlur = 24;
  }
  ctx.fillStyle = sphere;
  ctx.beginPath();
  ctx.arc(top.x, top.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = selected
    ? "rgba(254,240,138,0.95)"
    : "rgba(255,255,255,0.62)";
  ctx.lineWidth = selected ? 2.4 : 1.6;
  ctx.stroke();

  if (selected) {
    ctx.strokeStyle = "rgba(253,224,71,0.4)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(top.x, top.y, r + 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // simbol + / −
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(2.4, r * 0.15);
  ctx.lineCap = "round";
  const arm = r * 0.42;
  ctx.beginPath();
  ctx.moveTo(top.x - arm, top.y);
  ctx.lineTo(top.x + arm, top.y);
  if (positive) {
    ctx.moveTo(top.x, top.y - arm);
    ctx.lineTo(top.x, top.y + arm);
  }
  ctx.stroke();

  // label nilai muatan (sembunyikan sebagian saat kanvas sempit & muatan banyak)
  const showLabel =
    selected || charges.length <= 3 || width >= 560;
  if (showLabel) {
    drawPill(ctx, formatMicro(charge.q), top.x, top.y + r + 15, {
      width,
      background: "rgba(5,8,22,0.88)",
      border: selected
        ? "rgba(253,224,71,0.7)"
        : `rgba(${rgb},0.55)`,
      color: "#f8fafc",
      font: `700 11px ${FONT}`,
      height: 20,
    });
  }

  // vektor gaya total
  if (force && force.magnitude > 1e-9) {
    const len = forceArrowLengthCm(force.magnitude);
    const ux = force.fx / force.magnitude;
    const uy = force.fy / force.magnitude;
    const from: Vec3 = {
      x: charge.x - HALF_W,
      y: CHARGE_LIFT,
      z: charge.y - HALF_Z,
    };
    const to: Vec3 = {
      x: from.x + ux * len,
      y: CHARGE_LIFT,
      z: from.z + uy * len,
    };
    drawWorldArrow(ctx, proj, from, to, FORCE_COLOR, selected ? 3.6 : 2.8, selected ? 10 : 8.5);
    if (selected || charges.length <= 2) {
      const tip = proj.project(to.x, to.y, to.z);
      const label = `F = ${canvasSci(force.magnitude, 2)} N`;
      const labelY = clamp(tip.y - 14, 12, height - 12);
      drawPill(ctx, label, tip.x, labelY, {
        width,
        background: "rgba(67,20,7,0.88)",
        border: "rgba(251,146,60,0.6)",
        color: "#fed7aa",
        font: `700 10.5px ${FONT}`,
        height: 19,
        paddingX: 7,
      });
    }
  }

  ctx.restore();
}

/**
 * Menggambar seluruh pemandangan Ruang Medan 3D ke kanvas utama. Semua
 * koordinat kanvas dalam piksel CSS; pemanggil mengatur transform DPR.
 */
export function drawFieldScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: FieldRenderState,
  fieldAtSensor: { ex: number; ey: number; magnitude: number },
) {
  const { charges, camera, time, lines } = state;
  const proj = createProjector(width, height, camera);

  drawDarkBackdrop(ctx, width, height, {
    baseTop: "#060a1f",
    baseBottom: "#040612",
    glowA: {
      x: width * 0.5,
      y: height * 0.46,
      r: Math.max(width, height) * 0.62,
      color: "rgba(56,120,248,0.16)",
    },
    glowB: {
      x: width * 0.12,
      y: height * 0.16,
      r: Math.max(width, height) * 0.5,
      color: "rgba(139,92,246,0.18)",
    },
    glowC: {
      x: width * 0.9,
      y: height * 0.82,
      r: Math.max(width, height) * 0.5,
      color: "rgba(34,211,238,0.1)",
    },
  });

  drawFloor(ctx, proj, time, width, height);
  if (state.showLines) drawFieldLines(ctx, proj, lines, time);
  drawRipples(ctx, proj, state.ripples, time);
  if (state.activeId) {
    drawInteractionLines(ctx, proj, charges, state.activeId, width);
  }
  drawSensor(ctx, proj, state, width, fieldAtSensor);

  const sorted = sortChargesByDepth(proj, charges);
  for (const charge of sorted) {
    drawCharge(ctx, proj, charge, charges, state, width, height);
  }

  // Indikator ringan di sudut atas kanvas untuk mode 3D.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = "rgba(125,211,252,0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(width - 24, height - 22, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(width - 24, height - 22, 11, 4, -0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
