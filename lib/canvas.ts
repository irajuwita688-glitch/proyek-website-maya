import type { Point } from "./physics";

export type ChargeStyle = "positive" | "negative" | "neutral";

type ArrowOptions = {
  color?: string;
  width?: number;
  headLength?: number;
  dashed?: boolean;
};

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  options: ArrowOptions = {},
) {
  const { color = "#2563eb", width = 3, headLength = 11, dashed = false } = options;
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const distance = Math.hypot(to.x - from.x, to.y - from.y);

  if (distance < 1) return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  if (dashed) ctx.setLineDash([6, 6]);

  const shaftEnd = {
    x: to.x - Math.cos(angle) * Math.min(headLength * 0.85, distance * 0.7),
    y: to.y - Math.sin(angle) * Math.min(headLength * 0.85, distance * 0.7),
  };

  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(shaftEnd.x, shaftEnd.y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(
    to.x - Math.cos(angle - 0.38) * headLength,
    to.y - Math.sin(angle - 0.38) * headLength,
  );
  ctx.lineTo(
    to.x - Math.cos(angle + 0.38) * headLength,
    to.y - Math.sin(angle + 0.38) * headLength,
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSmallArrowHead(
  ctx: CanvasRenderingContext2D,
  point: Point,
  angle: number,
  color: string,
  size = 6,
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(point.x, point.y);
  ctx.lineTo(
    point.x - Math.cos(angle - 0.42) * size,
    point.y - Math.sin(angle - 0.42) * size,
  );
  ctx.lineTo(
    point.x - Math.cos(angle + 0.42) * size,
    point.y - Math.sin(angle + 0.42) * size,
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    color?: string;
    background?: string;
    font?: string;
    paddingX?: number;
    paddingY?: number;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
  } = {},
) {
  const {
    color = "#0f172a",
    background = "rgba(255,255,255,0.88)",
    font = "600 12px ui-sans-serif, system-ui, sans-serif",
    paddingX = 6,
    paddingY = 3,
    align = "center",
    baseline = "middle",
  } = options;

  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  const metrics = ctx.measureText(text);
  const width = metrics.width + paddingX * 2;
  const height = 18 + paddingY;

  let rectX = x - width / 2;
  if (align === "left") rectX = x - paddingX;
  if (align === "right") rectX = x - width + paddingX;

  ctx.fillStyle = background;
  ctx.beginPath();
  ctx.roundRect(rectX, y - height / 2, width, height, 7);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawCharge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  q: number,
  radius = 22,
  options: { selected?: boolean; showLabel?: boolean; label?: string } = {},
) {
  const { selected = false, showLabel = true, label } = options;
  const positive = q > 0;
  const neutral = q === 0;
  const base = neutral ? "#64748b" : positive ? "#ef4444" : "#2563eb";
  const dark = neutral ? "#334155" : positive ? "#b91c1c" : "#1e40af";
  const light = neutral ? "#94a3b8" : positive ? "#fca5a5" : "#93c5fd";

  ctx.save();

  // glow
  const glow = ctx.createRadialGradient(x, y, radius * 0.5, x, y, radius * 2.6);
  glow.addColorStop(0, positive ? "rgba(239,68,68,0.26)" : neutral ? "rgba(100,116,139,0.2)" : "rgba(37,99,235,0.26)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 2.6, 0, Math.PI * 2);
  ctx.fill();

  if (selected) {
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(x, y, radius + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const gradient = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
  gradient.addColorStop(0, light);
  gradient.addColorStop(0.5, base);
  gradient.addColorStop(1, dark);

  ctx.shadowColor = "rgba(15,23,42,0.24)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";

  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius - 1, 0, Math.PI * 2);
  ctx.stroke();

  // symbol
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(2.5, radius * 0.13);
  ctx.lineCap = "round";
  const arm = radius * 0.42;
  ctx.beginPath();
  ctx.moveTo(x - arm, y);
  ctx.lineTo(x + arm, y);
  ctx.stroke();
  if (positive) {
    ctx.beginPath();
    ctx.moveTo(x, y - arm);
    ctx.lineTo(x, y + arm);
    ctx.stroke();
  }

  if (showLabel) {
    const text = label ?? `${q > 0 ? "+" : ""}${Math.round(q * 10) / 10} µC`;
    drawLabel(ctx, text, x, y + radius + 17, {
      background: "rgba(255,255,255,0.94)",
      font: "700 11.5px ui-sans-serif, system-ui, sans-serif",
      color: dark,
    });
  }

  ctx.restore();
}

export function drawDashedConnection(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  label?: string,
) {
  ctx.save();
  ctx.strokeStyle = "rgba(71,85,105,0.5)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 7]);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  if (label) {
    drawLabel(ctx, label, (from.x + to.x) / 2, (from.y + to.y) / 2 - 14, {
      font: "600 11.5px ui-sans-serif, system-ui, sans-serif",
      color: "#475569",
      background: "rgba(248,250,252,0.92)",
    });
  }
}

export function drawFieldLine(
  ctx: CanvasRenderingContext2D,
  pointsPx: Point[],
  forward: boolean,
  color = "rgba(51,65,85,0.55)",
) {
  if (pointsPx.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(pointsPx[0].x, pointsPx[0].y);
  for (let i = 1; i < pointsPx.length; i += 1) {
    ctx.lineTo(pointsPx[i].x, pointsPx[i].y);
  }
  ctx.stroke();
  ctx.restore();

  const spacing = 46;
  let travelled = 0;
  for (let i = 2; i < pointsPx.length; i += 1) {
    travelled += Math.hypot(
      pointsPx[i].x - pointsPx[i - 1].x,
      pointsPx[i].y - pointsPx[i - 1].y,
    );
    if (travelled >= spacing) {
      travelled = 0;
      const previous = pointsPx[i - 1];
      const current = pointsPx[i];
      const angle = Math.atan2(current.y - previous.y, current.x - previous.x);
      drawSmallArrowHead(
        ctx,
        current,
        forward ? angle : angle + Math.PI,
        color,
        5.5,
      );
    }
  }
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stepPx: number,
) {
  ctx.save();
  ctx.strokeStyle = "rgba(148,163,184,0.18)";
  ctx.lineWidth = 1;
  for (let x = stepPx; x < width; x += stepPx) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = stepPx; y < height; y += stepPx) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawScaleBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  lengthPx: number,
  label: string,
) {
  ctx.save();
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + lengthPx, y);
  ctx.moveTo(x, y - 4);
  ctx.lineTo(x, y + 4);
  ctx.moveTo(x + lengthPx, y - 4);
  ctx.lineTo(x + lengthPx, y + 4);
  ctx.stroke();
  ctx.font = "600 10.5px ui-sans-serif, system-ui, sans-serif";
  ctx.fillStyle = "#475569";
  ctx.textAlign = "center";
  ctx.fillText(label, x + lengthPx / 2, y - 9);
  ctx.restore();
}

export function drawVector(
  ctx: CanvasRenderingContext2D,
  origin: Point,
  vector: Point,
  color: string,
  label?: string,
) {
  const magnitude = Math.hypot(vector.x, vector.y);
  if (magnitude < 2) return;
  const scale = Math.min(1, 130 / magnitude);
  const end = {
    x: origin.x + vector.x * scale,
    y: origin.y + vector.y * scale,
  };
  drawArrow(ctx, origin, end, { color, width: 3, headLength: 12 });
  if (label) {
    drawLabel(ctx, label, end.x, end.y - 16, {
      background: "rgba(255,255,255,0.94)",
      color,
      font: "700 11.5px ui-sans-serif, system-ui, sans-serif",
    });
  }
}
