export type StageTransform = {
  scale: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
};

/** Peta koordinat panggung logis (default 900×560) ke kanvas, ditambatkan di bawah. */
export function fitBottomStage(
  width: number,
  height: number,
  stageWidth = 900,
  stageHeight = 560,
): StageTransform {
  const scale = Math.min(width / stageWidth, height / stageHeight);
  const drawWidth = stageWidth * scale;
  const drawHeight = stageHeight * scale;
  return {
    scale,
    offsetX: (width - drawWidth) / 2,
    offsetY: height - drawHeight,
    width: drawWidth,
    height: drawHeight,
  };
}

/** Ubah koordinat pointer (client) menjadi koordinat panggung logis. */
export function pointerToStage(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  stageWidth = 900,
  stageHeight = 560,
) {
  const stage = fitBottomStage(rect.width, rect.height, stageWidth, stageHeight);
  return {
    x: (clientX - rect.left - stage.offsetX) / stage.scale,
    y: (clientY - rect.top - stage.offsetY) / stage.scale,
  };
}

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(value: number) {
  const x = clamp01(value);
  return x * x * (3 - 2 * x);
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** PRNG deterministik agar percobaan bisa diulang dengan urutan sama. */
export function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Star = { x: number; y: number; r: number; alpha: number };

export function makeStars(count: number, seed: number, width = 900, height = 560): Star[] {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => ({
    x: rand() * width,
    y: rand() * height,
    r: 0.6 + rand() * 1.5,
    alpha: 0.12 + rand() * 0.45,
  }));
}

export function drawStars(
  ctx: CanvasRenderingContext2D,
  stars: Star[],
  time: number,
) {
  ctx.save();
  for (let i = 0; i < stars.length; i += 1) {
    const star = stars[i];
    const twinkle = 0.65 + 0.35 * Math.sin(time * (0.8 + (i % 5) * 0.23) + i * 1.7);
    ctx.globalAlpha = star.alpha * twinkle;
    ctx.fillStyle = i % 4 === 0 ? "#a5f3fc" : i % 4 === 1 ? "#ddd6fe" : "#e2e8f0";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Latar gelap dengan pendar gradien; dipanggil dalam koordinat piksel CSS. */
export function drawDarkBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: {
    baseTop?: string;
    baseBottom?: string;
    glowA?: { x: number; y: number; r: number; color: string };
    glowB?: { x: number; y: number; r: number; color: string };
    glowC?: { x: number; y: number; r: number; color: string };
  } = {},
) {
  const base = ctx.createLinearGradient(0, 0, 0, height);
  base.addColorStop(0, options.baseTop ?? "#060a1e");
  base.addColorStop(0.55, "#070c22");
  base.addColorStop(1, options.baseBottom ?? "#040712");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  const glows = [options.glowA, options.glowB, options.glowC];
  for (const glow of glows) {
    if (!glow) continue;
    const gradient = ctx.createRadialGradient(
      glow.x,
      glow.y,
      0,
      glow.x,
      glow.y,
      glow.r,
    );
    gradient.addColorStop(0, glow.color);
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
}

/** Persegi panjang membulat tanpa perlu memeriksa dukungan roundRect. */
export function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/** Segitiga mata panah kecil di ujung polyline. */
export function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  size: number,
) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(
    x - Math.cos(angle - 0.42) * size,
    y - Math.sin(angle - 0.42) * size,
  );
  ctx.lineTo(
    x - Math.cos(angle + 0.42) * size,
    y - Math.sin(angle + 0.42) * size,
  );
  ctx.closePath();
  ctx.fill();
}
