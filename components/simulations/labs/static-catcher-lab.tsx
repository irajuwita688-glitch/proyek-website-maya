"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  MousePointer2,
  Play,
  RotateCcw,
  Target,
  Trophy,
  Wind,
  Zap,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type PointerEvent as ReactPointerEvent,
  type SetStateAction,
} from "react";
import {
  countClearedLevels,
  readLabProgress,
  updateLabProgress,
  type CatcherLabProgress,
} from "@/lib/labs";
import { clamp } from "@/lib/utils";
import {
  clamp01,
  drawArrowHead,
  drawDarkBackdrop,
  drawStars,
  fitBottomStage,
  makeStars,
  mulberry32,
  pointerToStage,
  roundedRect,
  smoothstep,
} from "./lab-canvas-utils";
import { LabInstructions, ScienceSection, type LabStep } from "./lab-kit";

const STAGE_W = 900;
const STAGE_H = 560;
const FLOOR_Y = 488;
const CHAR_OFFSET = 44;
const ANCHOR_Y = 300;
const BALLOON_RX = 38;
const BALLOON_RY = 48;
const CATCH_RADIUS = 44;
const SPAWN_LANES = [450, 250, 660, 350, 560, 760, 180, 800];

const STARS = makeStars(54, 23, STAGE_W, STAGE_H);

type LevelConfig = {
  id: number;
  name: string;
  tagline: string;
  duration: number;
  goal: number;
  radius: number;
  stringLen: number;
  spawnEvery: number;
  perWave: number;
  fallSpeed: number;
  wind: number;
  tip: string;
};

const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Pemanasan",
    tagline: "Medan tarik luas, angin tenang",
    duration: 50,
    goal: 8,
    radius: 160,
    stringLen: 195,
    spawnEvery: 1.15,
    perWave: 3,
    fallSpeed: 56,
    wind: 0,
    tip: "Jangkauan tarik balon paling luas. Dekatkan balon ke kerumunan kertas yang jatuh dan kumpulkan 8 kertas.",
  },
  {
    id: 2,
    name: "Angin Sepoi",
    tagline: "Medan lebih sempit, kertas melayang",
    duration: 50,
    goal: 14,
    radius: 132,
    stringLen: 180,
    spawnEvery: 0.92,
    perWave: 3,
    fallSpeed: 70,
    wind: 26,
    tip: "Angin mendorong kertas ke samping. Ikuti arah gerak kertas dan jangan menunggu di satu titik.",
  },
  {
    id: 3,
    name: "Pesta Kertas",
    tagline: "Banyak kertas, angin kencang",
    duration: 55,
    goal: 20,
    radius: 112,
    stringLen: 168,
    spawnEvery: 0.7,
    perWave: 4,
    fallSpeed: 84,
    wind: 42,
    tip: "Jangkauan tarik paling kecil dan kertas datang bergerombol. Gerakkan balon cepat mengikuti kertas terdekat.",
  },
];

const STEPS: LabStep[] = [
  {
    icon: Target,
    title: "Pilih level",
    text: "Tiga level dengan jangkauan tarik, jumlah kertas, dan angin yang berbeda.",
  },
  {
    icon: MousePointer2,
    title: "Gerakkan balon",
    text: "Arahkan balon dengan mouse, sentuhan di kanvas, tombol layar, atau tombol panah.",
  },
  {
    icon: Trophy,
    title: "Capai target skor",
    text: "Kumpulkan potongan kertas sebelum waktu habis, lalu lanjut ke level berikutnya.",
  },
];

type Paper = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  seed: number;
  kind: number;
  resting: boolean;
  pulled: boolean;
  dead?: boolean;
};

type Burst = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
};

type Popup = { x: number; y: number; life: number };

type GameStateName = "idle" | "playing" | "won" | "lost";

type GameInput = { left: boolean; right: boolean; up: boolean; down: boolean };

type Game = {
  levelIndex: number;
  state: GameStateName;
  score: number;
  timeLeft: number;
  elapsed: number;
  spawnAcc: number;
  lane: number;
  nextId: number;
  rng: () => number;
  papers: Paper[];
  bursts: Burst[];
  popups: Popup[];
  charX: number;
  balloonX: number;
  balloonY: number;
  targetX: number;
  targetY: number;
  balloonVX: number;
  balloonVY: number;
  walkPhase: number;
  time: number;
  input: GameInput;
  pointerId: number | null;
  collectFlash: number;
  shake: number;
};

type CatcherUi = {
  levelIndex: number;
  state: GameStateName;
  score: number;
  timeLeft: number;
};

function createGame(): Game {
  return {
    levelIndex: 0,
    state: "idle",
    score: 0,
    timeLeft: LEVELS[0].duration,
    elapsed: 0,
    spawnAcc: 0,
    lane: 0,
    nextId: 1,
    rng: mulberry32(1),
    papers: [],
    bursts: [],
    popups: [],
    charX: 406,
    balloonX: 450,
    balloonY: 235,
    targetX: 450,
    targetY: 235,
    balloonVX: 0,
    balloonVY: 0,
    walkPhase: 0,
    time: 0,
    input: { left: false, right: false, up: false, down: false },
    pointerId: null,
    collectFlash: 0,
    shake: 0,
  };
}

function resetGame(game: Game, levelIndex: number, state: GameStateName) {
  const level = LEVELS[levelIndex];
  game.levelIndex = levelIndex;
  game.state = state;
  game.score = 0;
  game.timeLeft = level.duration;
  game.elapsed = 0;
  game.spawnAcc = Math.max(0, level.spawnEvery - 0.35);
  game.lane = 0;
  game.nextId = 1;
  game.rng = mulberry32(20261234 + levelIndex * 7919);
  game.papers = [];
  game.bursts = [];
  game.popups = [];
  game.charX = 406;
  game.targetX = 450;
  game.targetY = 235;
  game.balloonX = 450;
  game.balloonY = 235;
  game.balloonVX = 0;
  game.balloonVY = 0;
  game.walkPhase = 0;
  game.time = 0;
  game.input = { left: false, right: false, up: false, down: false };
  game.pointerId = null;
  game.collectFlash = 0;
  game.shake = 0;
}

const PAPER_PALETTES = [
  ["#fef9c3", "#fde68a", "#f59e0b"],
  ["#e0f2fe", "#bae6fd", "#38bdf8"],
  ["#fce7f3", "#fbcfe8", "#f472b6"],
] as const;

function spawnBurst(game: Game, x: number, y: number) {
  const colors = ["#f472b6", "#f9a8d4", "#fde68a", "#67e8f9", "#fef3c7"];
  for (let i = 0; i < 11; i += 1) {
    const angle = game.rng() * Math.PI * 2;
    const speed = 70 + game.rng() * 220;
    const maxLife = 0.45 + game.rng() * 0.45;
    game.bursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: maxLife,
      maxLife,
      color: colors[Math.floor(game.rng() * colors.length)],
      size: 2 + game.rng() * 3.5,
    });
  }
}

function spawnWave(game: Game, level: LevelConfig) {
  for (let k = 0; k < level.perWave; k += 1) {
    const lane = SPAWN_LANES[game.lane % SPAWN_LANES.length];
    game.lane += 1;
    const r = game.rng;
    const x = clamp(lane + (r() - 0.5) * 56, 40, STAGE_W - 40);
    const w = 20 + r() * 11;
    const h = 14 + r() * 7;
    game.papers.push({
      id: game.nextId++,
      x,
      y: -24 - k * 28 - r() * 12,
      vx: level.wind * 0.3 + (r() - 0.5) * 16,
      vy: level.fallSpeed * (0.55 + r() * 0.15),
      w,
      h,
      rot: (r() - 0.5) * 0.9,
      vr: (r() - 0.5) * 3.8,
      seed: r() * 100,
      kind: Math.floor(r() * 3),
      resting: false,
      pulled: false,
    });
  }
}

function updateGame(
  game: Game,
  dt: number,
  timeSec: number,
  setUi: Dispatch<SetStateAction<CatcherUi>>,
  onFinish: () => void,
) {
  game.time = timeSec;
  const level = LEVELS[game.levelIndex];
  const playing = game.state === "playing";

  if (playing) {
    const moveSpeed = 430;
    if (game.input.left) game.targetX -= moveSpeed * dt;
    if (game.input.right) game.targetX += moveSpeed * dt;
    if (game.input.up) game.targetY -= moveSpeed * 0.7 * dt;
    if (game.input.down) game.targetY += moveSpeed * 0.7 * dt;
    game.targetX = clamp(game.targetX, 72, STAGE_W - 72);
    game.targetY = clamp(game.targetY, 102, 348);
  }

  const desiredChar = clamp(game.targetX - CHAR_OFFSET, 92, 760);
  const maxCharStep = 560 * dt;
  const charDelta = clamp(desiredChar - game.charX, -maxCharStep, maxCharStep);
  game.charX += charDelta;
  game.walkPhase += Math.abs(charDelta) * 0.05;

  const anchorX = game.charX + CHAR_OFFSET;
  const anchorY = ANCHOR_Y;
  let tx = game.targetX - anchorX;
  let ty = game.targetY - anchorY;
  const targetDist = Math.hypot(tx, ty);
  if (targetDist > level.stringLen) {
    tx = (tx / targetDist) * level.stringLen;
    ty = (ty / targetDist) * level.stringLen;
  }
  const bxTarget = anchorX + tx;
  const byTarget = anchorY + ty;
  const prevBX = game.balloonX;
  const prevBY = game.balloonY;
  const follow = 1 - Math.exp(-dt * 16);
  game.balloonX += (bxTarget - game.balloonX) * follow;
  game.balloonY += (byTarget - game.balloonY) * follow;
  const bx = game.balloonX;
  const by = game.balloonY;
  game.balloonVX = (bx - prevBX) / Math.max(dt, 0.001);
  game.balloonVY = (by - prevBY) / Math.max(dt, 0.001);

  game.collectFlash = Math.max(0, game.collectFlash - dt * 2.8);
  game.shake = Math.max(0, game.shake - dt * 4.5);

  if (playing) {
    game.timeLeft = Math.max(0, game.timeLeft - dt);
    game.elapsed += dt;
    game.spawnAcc += dt;
    while (game.spawnAcc >= level.spawnEvery) {
      game.spawnAcc -= level.spawnEvery;
      spawnWave(game, level);
    }
  }

  const floorY = FLOOR_Y;
  for (const paper of game.papers) {
    const dx = bx - paper.x;
    const dy = by - paper.y;
    const d = Math.hypot(dx, dy) || 0.001;
    const range = level.radius * (paper.resting ? 0.94 : 1);
    const inRange = d < range;
    paper.pulled = inRange;
    const dirX = dx / d;
    const dirY = dy / d;

    if (paper.resting && inRange) paper.resting = false;
    if (paper.resting) {
      paper.vx *= Math.exp(-dt * 6);
      paper.vy = 0;
      paper.rot += paper.vr * dt * 0.15;
      continue;
    }

    const gravity = level.fallSpeed * 1.35;
    let ax = 0;
    let ay = gravity;
    if (inRange) {
      const strength = 1 - d / range;
      const pull = 240 + 1900 * strength;
      ax += dirX * pull;
      ay += dirY * pull - gravity * 0.45;
    } else {
      ax +=
        level.wind * (0.6 + 0.4 * Math.sin(timeSec * 0.8 + paper.seed * 4)) +
        Math.sin(timeSec * 2.3 + paper.seed * 6.3) * 20;
    }
    paper.vx += ax * dt;
    paper.vy += ay * dt;
    const drag = inRange ? 0.9 : 1.35;
    const damp = Math.exp(-drag * dt);
    paper.vx *= damp;
    paper.vy *= damp;
    const speed = Math.hypot(paper.vx, paper.vy);
    if (speed > 660) {
      paper.vx = (paper.vx / speed) * 660;
      paper.vy = (paper.vy / speed) * 660;
    }
    paper.x += paper.vx * dt;
    paper.y += paper.vy * dt;

    if (paper.x < 16) {
      paper.x = 16;
      paper.vx = Math.abs(paper.vx) * 0.4;
    } else if (paper.x > STAGE_W - 16) {
      paper.x = STAGE_W - 16;
      paper.vx = -Math.abs(paper.vx) * 0.4;
    }
    paper.rot += (paper.vr + (inRange ? (paper.vx >= 0 ? 2.1 : -2.1) : 0)) * dt;

    if (paper.y > floorY - paper.h / 2) {
      paper.y = floorY - paper.h / 2;
      if (!inRange) {
        paper.vy = 0;
        paper.vx *= 0.6;
        paper.resting = true;
        paper.rot *= 0.85;
      } else {
        paper.vy = Math.min(paper.vy, 0);
      }
    }

    if (playing) {
      const dAfter = Math.hypot(bx - paper.x, by - paper.y);
      if (dAfter < CATCH_RADIUS) {
        paper.dead = true;
        game.score += 1;
        game.collectFlash = 1;
        game.shake = Math.min(1, game.shake + 0.35);
        spawnBurst(game, paper.x, paper.y);
        game.popups.push({ x: paper.x, y: paper.y - 16, life: 0 });
      }
    }
  }

  if (game.papers.some((paper) => paper.dead)) {
    game.papers = game.papers.filter((paper) => !paper.dead);
  }
  if (game.papers.length > 46) {
    const restingIndex = game.papers.findIndex((paper) => paper.resting);
    game.papers.splice(restingIndex >= 0 ? restingIndex : 0, 1);
  }

  for (const burst of game.bursts) {
    burst.life -= dt;
    burst.vy += 360 * dt;
    burst.vx *= Math.exp(-dt * 1.6);
    burst.x += burst.vx * dt;
    burst.y += burst.vy * dt;
  }
  game.bursts = game.bursts.filter((burst) => burst.life > 0);

  for (const popup of game.popups) popup.life += dt;
  game.popups = game.popups.filter((popup) => popup.life < 0.9);

  if (playing) {
    if (game.score >= level.goal) {
      game.state = "won";
      game.collectFlash = 1;
      onFinish();
    } else if (game.timeLeft <= 0) {
      game.state = "lost";
      onFinish();
    }
  }

  // Sinkronisasi UI (hanya saat nilai penting berubah)
  void setUi;
}

/* ------------------------------------------------------------------ */
/*  Canvas drawing                                                     */
/* ------------------------------------------------------------------ */

function drawPlusMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  glow = 0,
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (glow > 0) {
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, size * 0.42);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
  ctx.restore();
}

function drawMinusMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  glow = 0,
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (glow > 0) {
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.4, size * 0.46);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.stroke();
  ctx.restore();
}

function drawPaper(
  ctx: CanvasRenderingContext2D,
  paper: Paper,
  time: number,
) {
  const palette = PAPER_PALETTES[paper.kind % PAPER_PALETTES.length];
  ctx.save();
  ctx.translate(paper.x, paper.y);
  ctx.rotate(paper.rot);
  if (paper.pulled) {
    ctx.shadowColor = "rgba(244,114,182,0.85)";
    ctx.shadowBlur = 14;
  } else {
    ctx.shadowColor = "rgba(2,6,23,0.45)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
  }
  const grad = ctx.createLinearGradient(-paper.w / 2, -paper.h / 2, paper.w / 2, paper.h / 2);
  grad.addColorStop(0, palette[0]);
  grad.addColorStop(1, palette[1]);
  ctx.fillStyle = grad;
  roundedRect(ctx, -paper.w / 2, -paper.h / 2, paper.w, paper.h, 3.5);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 1;
  ctx.stroke();
  // lipatan kecil
  ctx.strokeStyle = palette[2];
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-paper.w * 0.24, -paper.h * 0.18);
  ctx.lineTo(paper.w * 0.16, -paper.h * 0.18);
  ctx.moveTo(-paper.w * 0.24, paper.h * 0.12);
  ctx.lineTo(paper.w * 0.04, paper.h * 0.12);
  ctx.stroke();
  ctx.restore();

  // kilau kecil saat tertarik
  if (paper.pulled) {
    const spark = 0.5 + 0.5 * Math.sin(time * 9 + paper.seed);
    ctx.save();
    ctx.globalAlpha = 0.5 * spark;
    ctx.fillStyle = "#fbcfe8";
    ctx.beginPath();
    ctx.arc(paper.x - paper.w * 0.32, paper.y - paper.h * 0.35, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCatcherCharacter(
  ctx: CanvasRenderingContext2D,
  game: Game,
  time: number,
) {
  const cx = game.charX;
  const moving = Math.abs(game.input.left || game.input.right ? 1 : 0) > 0;
  const stride = moving ? Math.sin(game.walkPhase) * 15 : 0;
  const bob = moving ? -Math.abs(Math.sin(game.walkPhase)) * 3.2 : Math.sin(time * 2.2) * 1.3;
  const anchor = { x: cx + CHAR_OFFSET, y: ANCHOR_Y };

  // bayangan
  const shadow = ctx.createRadialGradient(cx, FLOOR_Y + 2, 4, cx, FLOOR_Y + 2, 64);
  shadow.addColorStop(0, "rgba(2,6,23,0.7)");
  shadow.addColorStop(1, "rgba(2,6,23,0)");
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(cx, FLOOR_Y + 3, 64, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // kaki
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#172033";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(cx - 9, 388);
  ctx.lineTo(cx - 12 + stride, 460);
  ctx.stroke();
  ctx.strokeStyle = "#1f2a44";
  ctx.beginPath();
  ctx.moveTo(cx + 9, 388);
  ctx.lineTo(cx + 12 - stride, 460);
  ctx.stroke();
  for (const [fx, flip] of [
    [cx - 12 + stride, -1],
    [cx + 12 - stride, 1],
  ] as const) {
    ctx.fillStyle = "#e2e8f0";
    roundedRect(ctx, fx - 9 + flip * 2, 456, 25, 12, 6);
    ctx.fill();
    ctx.strokeStyle = "rgba(14,165,233,0.7)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx - 5 + flip * 2, 466.5);
    ctx.lineTo(fx + 12 + flip * 2, 466.5);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(0, bob);

  // lengan belakang (kiri)
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#0891b2";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(cx - 23, 314);
  ctx.quadraticCurveTo(cx - 42, 338, cx - 34 - stride * 0.7, 364);
  ctx.stroke();
  ctx.fillStyle = "#f4c69f";
  ctx.beginPath();
  ctx.arc(cx - 33 - stride * 0.7, 370, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // jaket hoodie
  const hoodie = ctx.createLinearGradient(cx - 30, 300, cx + 30, 396);
  hoodie.addColorStop(0, "#67e8f9");
  hoodie.addColorStop(0.5, "#22d3ee");
  hoodie.addColorStop(1, "#0369a1");
  ctx.fillStyle = hoodie;
  ctx.beginPath();
  ctx.moveTo(cx - 25, 306);
  ctx.quadraticCurveTo(cx - 35, 340, cx - 26, 392);
  ctx.quadraticCurveTo(cx, 400, cx + 26, 392);
  ctx.quadraticCurveTo(cx + 35, 340, cx + 25, 306);
  ctx.quadraticCurveTo(cx, 296, cx - 25, 306);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(8,47,73,0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // kerah hoodie
  ctx.strokeStyle = "rgba(224,242,254,0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, 302, 16, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // saku depan
  roundedRect(ctx, cx - 20, 348, 40, 22, 7);
  ctx.strokeStyle = "rgba(8,47,73,0.4)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // emblem petir
  ctx.save();
  ctx.fillStyle = "#fde047";
  ctx.shadowColor = "rgba(253,224,71,0.8)";
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(cx + 2, 318);
  ctx.lineTo(cx - 7, 334);
  ctx.lineTo(cx - 1, 334);
  ctx.lineTo(cx - 4, 346);
  ctx.lineTo(cx + 8, 328);
  ctx.lineTo(cx + 2, 328);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // leher
  ctx.fillStyle = "#efb88f";
  roundedRect(ctx, cx - 1, 288, 14, 18, 6);
  ctx.fill();

  // rambut belakang (ponytail)
  const sway = Math.sin(time * 2.4 + game.walkPhase) * 5;
  ctx.fillStyle = "#312e81";
  ctx.beginPath();
  ctx.moveTo(cx - 26, 254);
  ctx.quadraticCurveTo(cx - 58, 262 + sway, cx - 46, 304 + sway);
  ctx.quadraticCurveTo(cx - 34, 286, cx - 22, 276);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(129,140,248,0.45)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // kepala
  const hx = cx + 2;
  const hy = 262;
  ctx.fillStyle = "#eeb58c";
  ctx.beginPath();
  ctx.arc(hx - 28, hy + 6, 6.5, 0, Math.PI * 2);
  ctx.fill();
  const skin = ctx.createRadialGradient(hx - 8, hy - 12, 4, hx, hy, 36);
  skin.addColorStop(0, "#fde7cf");
  skin.addColorStop(0.7, "#f6c9a4");
  skin.addColorStop(1, "#d99a72");
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 29, 33, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(120,72,48,0.35)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // pipi
  ctx.fillStyle = "rgba(244,114,182,0.3)";
  ctx.beginPath();
  ctx.ellipse(hx + 10, hy + 11, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // mata
  const blink = time % 3.9 > 3.76;
  const happy = game.collectFlash > 0.55;
  if (blink || happy) {
    ctx.strokeStyle = "#1f2937";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (happy) {
      ctx.arc(hx + 3, hy - 2, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + 18, hy - 2, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.moveTo(hx - 1, hy - 2);
      ctx.lineTo(hx + 7, hy - 2);
      ctx.moveTo(hx + 14, hy - 2);
      ctx.lineTo(hx + 22, hy - 2);
      ctx.stroke();
    }
  } else {
    for (const ex of [hx + 3, hx + 18]) {
      ctx.fillStyle = "#1e1b4b";
      ctx.beginPath();
      ctx.ellipse(ex, hy - 2, 3.1, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.arc(ex + 1, hy - 4, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // alis
  ctx.strokeStyle = "#312e81";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(hx - 1, hy - 10);
  ctx.lineTo(hx + 6, hy - 10);
  ctx.moveTo(hx + 15, hy - 10);
  ctx.lineTo(hx + 22, hy - 10);
  ctx.stroke();
  // senyum
  ctx.strokeStyle = "#9a5b43";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(hx + 11, hy + 8, 8, 0.15, Math.PI * (happy ? 0.9 : 0.62));
  ctx.stroke();

  // topi rambut (bob) + highlight
  const hair = ctx.createLinearGradient(hx - 30, hy - 38, hx + 22, hy + 10);
  hair.addColorStop(0, "#6366f1");
  hair.addColorStop(0.5, "#3f3aa8");
  hair.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 33, 36, 0, Math.PI * 0.92, Math.PI * 1.99);
  ctx.quadraticCurveTo(hx + 6, hy - 14, hx - 31, hy + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(165,180,252,0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 32, 35, 0, Math.PI * 1.12, Math.PI * 1.48);
  ctx.stroke();

  // penjepit rambut bercahaya
  ctx.save();
  ctx.fillStyle = "#22d3ee";
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 10;
  roundedRect(ctx, hx - 24, hy - 24, 15, 6, 3);
  ctx.fill();
  ctx.restore();

  // lengan depan memegang tali balon
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(cx + 22, 314);
  ctx.lineTo(cx + 38, 338);
  ctx.stroke();
  ctx.strokeStyle = "#67e8f9";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx + 38, 338);
  ctx.lineTo(anchor.x - 2, anchor.y + 6);
  ctx.stroke();
  ctx.fillStyle = "#f4c69f";
  ctx.beginPath();
  ctx.arc(anchor.x, anchor.y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(120,72,48,0.35)";
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  return anchor;
}

function drawAttractionEffects(
  ctx: CanvasRenderingContext2D,
  game: Game,
  level: LevelConfig,
  bx: number,
  by: number,
  time: number,
) {
  // lingkaran jangkauan
  ctx.save();
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.6);
  const rangeGlow = ctx.createRadialGradient(bx, by, level.radius * 0.2, bx, by, level.radius);
  rangeGlow.addColorStop(0, `rgba(244,114,182,${0.06 + 0.03 * pulse})`);
  rangeGlow.addColorStop(1, "rgba(244,114,182,0)");
  ctx.fillStyle = rangeGlow;
  ctx.beginPath();
  ctx.arc(bx, by, level.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(249,168,212,${0.28 + 0.14 * pulse})`;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 9]);
  ctx.lineDashOffset = -time * 22;
  ctx.beginPath();
  ctx.arc(bx, by, level.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(103,232,249,0.14)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(bx, by, level.radius * 0.56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // garis gaya tarik ke kertas yang terkena medan balon
  for (const paper of game.papers) {
    const dx = paper.x - bx;
    const dy = paper.y - by;
    const d = Math.hypot(dx, dy);
    if (d > level.radius * 1.08 || d < 4) continue;
    const strength = clamp01(1 - d / (level.radius * 1.08));
    const toBalloonAngle = Math.atan2(-dy, -dx);
    const startX = bx + (dx / d) * (BALLOON_RX + 4);
    const startY = by + (dy / d) * (BALLOON_RY * 0.7 + 4);
    const endX = paper.x + (dx / d) * 10;
    const endY = paper.y + (dy / d) * 10;
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    const nx = -dy / d;
    const ny = dx / d;
    const bend = Math.sin(time * 3.2 + paper.seed) * 14;
    const ctrlX = midX + nx * bend;
    const ctrlY = midY + ny * bend;

    ctx.save();
    const alpha = 0.22 + 0.5 * strength;
    ctx.strokeStyle = `rgba(244,114,182,${alpha})`;
    ctx.shadowColor = "rgba(244,114,182,0.9)";
    ctx.shadowBlur = 9 * strength;
    ctx.lineWidth = 1.2 + 1.3 * strength;
    ctx.setLineDash([5, 7]);
    ctx.lineDashOffset = -time * 46;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // panah gaya menuju balon
    ctx.fillStyle = `rgba(125,211,252,${0.45 + 0.45 * strength})`;
    drawArrowHead(ctx, endX, endY, toBalloonAngle, 8 + 4 * strength);
    ctx.restore();

    // penanda polarisasi kertas: + di sisi dekat balon, − di sisi jauh
    const ux = -dx / d;
    const uy = -dy / d;
    const markerAlpha = (0.45 + 0.55 * strength) * (0.75 + 0.25 * Math.sin(time * 6 + paper.seed));
    drawPlusMark(
      ctx,
      paper.x + ux * 11,
      paper.y + uy * 11,
      3.6,
      "#fde68a",
      markerAlpha,
      8,
    );
    drawMinusMark(
      ctx,
      paper.x - ux * 11,
      paper.y - uy * 11,
      3.4,
      "#7dd3fc",
      markerAlpha * 0.85,
    );
  }
}

function drawCatcherScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  game: Game,
  time: number,
) {
  const level = LEVELS[game.levelIndex];
  drawDarkBackdrop(ctx, width, height, {
    baseTop: "#070a1e",
    baseBottom: "#05060f",
    glowA: {
      x: width * 0.74,
      y: height * 0.3,
      r: Math.max(width, height) * 0.58,
      color: "rgba(236,72,153,0.16)",
    },
    glowB: {
      x: width * 0.2,
      y: height * 0.36,
      r: Math.max(width, height) * 0.55,
      color: "rgba(56,189,248,0.15)",
    },
    glowC: {
      x: width * 0.5,
      y: height * 1.02,
      r: Math.max(width, height) * 0.55,
      color: "rgba(139,92,246,0.12)",
    },
  });

  const stage = fitBottomStage(width, height, STAGE_W, STAGE_H);
  ctx.save();
  ctx.translate(stage.offsetX, stage.offsetY);
  ctx.scale(stage.scale, stage.scale);

  // sedikit guncangan saat menangkap kertas
  if (game.shake > 0.01) {
    const shakeAmount = game.shake * 4;
    ctx.translate(
      Math.sin(time * 62) * shakeAmount,
      Math.cos(time * 51) * shakeAmount * 0.6,
    );
  }

  drawStars(ctx, STARS, time);

  // lantai
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, STAGE_H);
  floor.addColorStop(0, "rgba(20,20,58,0.92)");
  floor.addColorStop(1, "rgba(5,7,18,0.98)");
  ctx.fillStyle = floor;
  ctx.fillRect(-20, FLOOR_Y, STAGE_W + 40, STAGE_H - FLOOR_Y + 20);
  ctx.save();
  ctx.strokeStyle = "rgba(244,114,182,0.12)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= 10; i += 1) {
    const bottomX = i * 90;
    const topX = 450 + (bottomX - 450) * 0.64;
    ctx.beginPath();
    ctx.moveTo(topX, FLOOR_Y);
    ctx.lineTo(bottomX, STAGE_H);
    ctx.stroke();
  }
  for (const y of [508, 532, 556]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE_W, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(244,114,182,0.4)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(STAGE_W, FLOOR_Y);
  ctx.stroke();

  const bob = Math.sin(time * 2.4) * 4;
  const bx = game.balloonX;
  const by = game.balloonY + bob;

  // aura jangkauan & garis gaya
  drawAttractionEffects(ctx, game, level, bx, by, time);

  // kertas
  for (const paper of game.papers) drawPaper(ctx, paper, time);

  // karakter & tali
  const anchor = drawCatcherCharacter(ctx, game, time);
  const knotX = bx - game.balloonVX * 0.012;
  const knotY = by + BALLOON_RY + 2;
  ctx.save();
  ctx.strokeStyle = "rgba(226,232,240,0.78)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  const ctrlX = (anchor.x + knotX) / 2 - game.balloonVX * 0.035;
  const ctrlY = (anchor.y + knotY) / 2 + 26;
  ctx.beginPath();
  ctx.moveTo(anchor.x, anchor.y + 2);
  ctx.quadraticCurveTo(ctrlX, ctrlY, knotX, knotY);
  ctx.stroke();
  ctx.restore();

  // balon
  ctx.save();
  const halo = ctx.createRadialGradient(bx, by, BALLOON_RX * 0.4, bx, by, level.radius * 0.62);
  const flash = game.collectFlash;
  halo.addColorStop(0, `rgba(244,114,182,${0.3 + 0.25 * flash})`);
  halo.addColorStop(1, "rgba(244,114,182,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(bx, by, level.radius * 0.62, 0, Math.PI * 2);
  ctx.fill();

  // simpul balon
  ctx.fillStyle = "#be185d";
  ctx.beginPath();
  ctx.moveTo(bx, by + BALLOON_RY - 2);
  ctx.lineTo(bx - 8, by + BALLOON_RY + 11);
  ctx.lineTo(bx + 8, by + BALLOON_RY + 11);
  ctx.closePath();
  ctx.fill();

  const balloon = ctx.createRadialGradient(bx - 14, by - 18, 4, bx, by, BALLOON_RY + 8);
  balloon.addColorStop(0, "#fce7f3");
  balloon.addColorStop(0.28, "#f9a8d4");
  balloon.addColorStop(0.62, "#ec4899");
  balloon.addColorStop(1, "#831843");
  ctx.fillStyle = balloon;
  ctx.shadowColor = "rgba(244,114,182,0.6)";
  ctx.shadowBlur = 22 + flash * 20;
  ctx.beginPath();
  ctx.ellipse(bx, by, BALLOON_RX, BALLOON_RY, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // pantulan cahaya
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(bx - 3, by - 2, BALLOON_RX - 16, BALLOON_RY - 18, -0.12, Math.PI * 1.05, Math.PI * 1.38);
  ctx.stroke();
  ctx.restore();

  // tanda − pada balon (kelebihan elektron)
  const minusSpots: ReadonlyArray<readonly [number, number]> = [
    [-16, -22],
    [12, -26],
    [18, 2],
    [-4, 6],
    [-20, 16],
  ];
  minusSpots.forEach(([dx, dy], index) => {
    const orbit = Math.sin(time * 2.4 + index * 1.3) * 2.2;
    drawMinusMark(
      ctx,
      bx + dx,
      by + dy + orbit,
      4.2,
      "#ffffff",
      0.72 + 0.2 * Math.sin(time * 5 + index),
      6,
    );
  });

  // kilau saat baru menangkap
  if (flash > 0.02) {
    ctx.strokeStyle = `rgba(253,224,71,${flash * 0.8})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bx, by, BALLOON_RX + 12 + (1 - flash) * 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(125,211,252,${flash * 0.7})`;
    ctx.beginPath();
    ctx.arc(bx, by, BALLOON_RX + 24 + (1 - flash) * 36, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // partikel pecahan
  for (const burst of game.bursts) {
    const alpha = clamp01(burst.life / burst.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = burst.color;
    ctx.shadowColor = burst.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(burst.x, burst.y, burst.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // teks +1
  for (const popup of game.popups) {
    const progress = popup.life / 0.9;
    const alpha = 1 - smoothstep(progress);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "800 22px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(5,8,22,0.85)";
    ctx.strokeText("+1", popup.x, popup.y - progress * 46);
    ctx.fillStyle = "#fde047";
    ctx.fillText("+1", popup.x, popup.y - progress * 46);
    ctx.restore();
  }

  ctx.restore();
}

/* ------------------------------------------------------------------ */
/*  React component                                                    */
/* ------------------------------------------------------------------ */

export function StaticCatcherLab() {
  const [ui, setUi] = useState<CatcherUi>({
    levelIndex: 0,
    state: "idle",
    score: 0,
    timeLeft: LEVELS[0].duration,
  });
  const [progress, setProgress] = useState<CatcherLabProgress | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  if (!gameRef.current) {
    const game = createGame();
    resetGame(game, 0, "idle");
    gameRef.current = game;
  }

  const publishedRef = useRef({
    state: "idle" as GameStateName,
    score: 0,
    second: LEVELS[0].duration,
    levelIndex: 0,
  });
  const finishRef = useRef<() => void>(() => {});

  const syncUi = () => {
    const game = gameRef.current;
    if (!game) return;
    publishedRef.current = {
      state: game.state,
      score: game.score,
      second: Math.ceil(game.timeLeft),
      levelIndex: game.levelIndex,
    };
    setUi({
      levelIndex: game.levelIndex,
      state: game.state,
      score: game.score,
      timeLeft: game.timeLeft,
    });
  };

  const commitProgress = () => {
    const game = gameRef.current;
    if (!game) return;
    if (game.score <= 0 && game.state !== "won" && game.state !== "lost") return;
    const level = LEVELS[game.levelIndex];
    const next = updateLabProgress("catcher", (current) => ({
      bestScore: Math.max(current?.bestScore ?? 0, game.score),
      clearedLevels:
        game.state === "won"
          ? Array.from(new Set([...(current?.clearedLevels ?? []), level.id]))
          : (current?.clearedLevels ?? []),
      lastLevel: level.id,
    }));
    setProgress(next.catcher);
  };
  finishRef.current = commitProgress;

  // muat rekor dari penyimpanan lokal
  useEffect(() => {
    setProgress(readLabProgress().catcher);
  }, []);

  // loop animasi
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
      const game = gameRef.current;
      if (game) {
        updateGame(game, dt, now / 1000, setUi, () => finishRef.current());
        const published = publishedRef.current;
        const second = Math.ceil(game.timeLeft);
        if (
          published.state !== game.state ||
          published.score !== game.score ||
          published.second !== second ||
          published.levelIndex !== game.levelIndex
        ) {
          publishedRef.current = {
            state: game.state,
            score: game.score,
            second,
            levelIndex: game.levelIndex,
          };
          setUi({
            levelIndex: game.levelIndex,
            state: game.state,
            score: game.score,
            timeLeft: game.timeLeft,
          });
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssW, cssH);
        drawCatcherScene(ctx, cssW, cssH, game, now / 1000);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  // keyboard: panah / WASD
  useEffect(() => {
    const keyMap: Record<string, keyof GameInput> = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down",
      a: "left",
      d: "right",
      w: "up",
      s: "down",
    };
    const isTyping = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target)) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const dir = keyMap[key];
      if (!dir) return;
      const game = gameRef.current;
      if (!game || game.state !== "playing") return;
      event.preventDefault();
      game.input[dir] = true;
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const dir = keyMap[key];
      if (!dir) return;
      const game = gameRef.current;
      if (!game) return;
      game.input[dir] = false;
    };
    const clearInput = () => {
      const game = gameRef.current;
      if (game) {
        game.input = { left: false, right: false, up: false, down: false };
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearInput);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearInput);
    };
  }, []);

  // simpan progres saat keluar dari lab
  useEffect(
    () => () => {
      const game = gameRef.current;
      if (!game) return;
      if (game.score <= 0 && game.state !== "won" && game.state !== "lost") return;
      const level = LEVELS[game.levelIndex];
      updateLabProgress("catcher", (current) => ({
        bestScore: Math.max(current?.bestScore ?? 0, game.score),
        clearedLevels:
          game.state === "won"
            ? Array.from(new Set([...(current?.clearedLevels ?? []), level.id]))
            : (current?.clearedLevels ?? []),
        lastLevel: level.id,
      }));
    },
    [],
  );

  const startGame = () => {
    const game = gameRef.current;
    if (!game) return;
    if (game.state === "playing") return;
    game.state = "playing";
    syncUi();
  };

  const restartGame = () => {
    const game = gameRef.current;
    if (!game) return;
    commitProgress();
    resetGame(game, game.levelIndex, "playing");
    syncUi();
  };

  const selectLevel = (levelIndex: number) => {
    const game = gameRef.current;
    if (!game) return;
    commitProgress();
    resetGame(game, levelIndex, "idle");
    syncUi();
  };

  const nextLevel = () => {
    const game = gameRef.current;
    if (!game) return;
    commitProgress();
    const next = Math.min(LEVELS.length - 1, game.levelIndex + 1);
    resetGame(game, next, "playing");
    syncUi();
  };

  const setInput = (dir: keyof GameInput, active: boolean) => {
    const game = gameRef.current;
    if (game) game.input[dir] = active;
  };

  const moveBalloonTo = (clientX: number, clientY: number) => {
    const wrap = wrapRef.current;
    const game = gameRef.current;
    if (!wrap || !game) return;
    const rect = wrap.getBoundingClientRect();
    const point = pointerToStage(clientX, clientY, rect && rect.width > 0 ? rect : { left: 0, top: 0, width: 900, height: 560 });
    game.targetX = clamp(point.x, 72, STAGE_W - 72);
    game.targetY = clamp(point.y, 102, 348);
  };

  const onCanvasPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const game = gameRef.current;
    if (!game) return;
    game.pointerId = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveBalloonTo(event.clientX, event.clientY);
  };

  const onCanvasPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const game = gameRef.current;
    if (!game) return;
    if (event.pointerType === "mouse" || game.pointerId === event.pointerId) {
      moveBalloonTo(event.clientX, event.clientY);
    }
  };

  const onCanvasPointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const game = gameRef.current;
    if (game && game.pointerId === event.pointerId) game.pointerId = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const level = LEVELS[ui.levelIndex];
  const secondsLeft = Math.max(0, Math.ceil(ui.timeLeft));
  const progressPercent = clamp((ui.score / level.goal) * 100, 0, 100);
  const timePercent = clamp((ui.timeLeft / level.duration) * 100, 0, 100);
  const cleared = countClearedLevels(progress);
  const bestScore = progress?.bestScore ?? 0;
  const clearedSet = new Set(progress?.clearedLevels ?? []);
  const playing = ui.state === "playing";
  const elapsed = Math.max(0, level.duration - ui.timeLeft);

  const observation =
    ui.state === "playing"
      ? ui.score === 0
        ? `Level ${level.id} — ${level.name}. ${level.tip}`
        : `${ui.score} kertas tertangkap dari target ${level.goal}. ${level.tip}`
      : ui.state === "won"
        ? `Hebat! Level ${level.id} selesai dengan skor ${ui.score} dalam sekitar ${Math.round(elapsed)} detik. Kertas netral tertarik karena sisi yang menghadap balon terpolarisasi menjadi lebih positif.`
        : ui.state === "lost"
          ? `Waktu habis dengan skor ${ui.score} dari target ${level.goal}. Coba lagi: jaga balon tetap dekat dengan kertas yang jatuh agar gaya tarik Coulomb (F ∝ 1/r²) cukup kuat.`
          : `Level ${level.id} — ${level.name}: kumpulkan ${level.goal} kertas dalam ${level.duration} detik. ${level.tip}`;

  return (
    <div id="lab-catcher" data-lab-view="catcher">
      <LabInstructions steps={STEPS} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0">
          <div
            ref={wrapRef}
            className="lab-canvas-shell aspect-[5/4] sm:aspect-[16/10]"
          >
            <canvas
              ref={canvasRef}
              className="lab-stage-canvas cursor-crosshair"
              onPointerDown={onCanvasPointerDown}
              onPointerMove={onCanvasPointerMove}
              onPointerUp={onCanvasPointerUp}
              onPointerCancel={onCanvasPointerUp}
              role="img"
              aria-label={`Game Static Electricity Catcher level ${level.id} ${level.name}. Skor ${ui.score} dari target ${level.goal}, sisa waktu ${secondsLeft} detik.`}
            />

            {/* HUD */}
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-300/25 bg-[#050816]/80 px-3 py-1.5 text-[11px] font-extrabold text-pink-100 backdrop-blur">
                  <Target size={12} className="text-pink-300" />
                  Skor
                  <span className="font-mono text-pink-200" data-testid="catcher-score">
                    {ui.score}/{level.goal}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#050816]/80 px-3 py-1.5 text-[10.5px] font-bold text-slate-200 backdrop-blur">
                  <span className="font-mono text-cyan-300">L{level.id}</span>
                  {level.name}
                </span>
                {playing ? (
                  <span className="hidden items-center gap-1.5 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-2.5 py-1.5 text-[10.5px] font-bold text-emerald-200 backdrop-blur sm:inline-flex">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                    Bermain
                  </span>
                ) : null}
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cyan-300/25 bg-[#050816]/80 px-3 py-1.5 font-mono text-[11px] font-extrabold text-cyan-100 backdrop-blur">
                <Clock size={12} className="text-cyan-300" />
                <span data-testid="catcher-timer">{secondsLeft} dtk</span>
              </span>
            </div>

            {/* Overlay status permainan */}
            {ui.state !== "playing" ? (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#050816]/82 p-4 backdrop-blur-sm">
                <div className="w-full max-w-sm rounded-2xl border border-white/12 bg-[#0a1024]/92 p-5 text-center shadow-2xl">
                  {ui.state === "idle" ? (
                    <>
                      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-pink-400/25 to-cyan-400/20 text-pink-200 ring-1 ring-inset ring-pink-300/30">
                        <Target size={22} />
                      </span>
                      <p className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-pink-300">
                        Level {level.id} · {level.name}
                      </p>
                      <h3 className="mt-1 text-xl font-extrabold text-white">
                        Siap menangkap kertas?
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        Kumpulkan <strong className="text-white">{level.goal} potongan kertas</strong>{" "}
                        dalam <strong className="text-white">{level.duration} detik</strong> dengan
                        mendekatkan balon bermuatan.
                      </p>
                      <p className="mt-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] leading-relaxed text-slate-400">
                        {level.tip}
                      </p>
                      <button
                        type="button"
                        onClick={startGame}
                        data-testid="catcher-start"
                        className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-400 via-fuchsia-400 to-cyan-300 text-sm font-extrabold text-slate-950 shadow-[0_14px_30px_-14px_rgba(236,72,153,0.9)] transition hover:brightness-110"
                      >
                        <Play size={16} />
                        Mulai Permainan
                      </button>
                    </>
                  ) : null}

                  {ui.state === "won" ? (
                    <>
                      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-amber-400/20 text-amber-300 ring-1 ring-inset ring-amber-300/30">
                        <Trophy size={22} />
                      </span>
                      <p className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-300">
                        Level {level.id} selesai
                      </p>
                      <h3 className="mt-1 text-xl font-extrabold text-white">
                        Target tercapai!
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        Skor <strong className="text-white">{ui.score}</strong> dari target{" "}
                        {level.goal} · sisa waktu {secondsLeft} detik.
                      </p>
                      <div className="mt-4 grid gap-2">
                        {ui.levelIndex < LEVELS.length - 1 ? (
                          <button
                            type="button"
                            onClick={nextLevel}
                            data-testid="catcher-next"
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-400 via-fuchsia-400 to-cyan-300 text-sm font-extrabold text-slate-950 transition hover:brightness-110"
                          >
                            <Zap size={15} />
                            Level Berikutnya
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => selectLevel(0)}
                            data-testid="catcher-finish"
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-400 via-fuchsia-400 to-cyan-300 text-sm font-extrabold text-slate-950 transition hover:brightness-110"
                          >
                            <Trophy size={15} />
                            Selesai · Pilih Level Lagi
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={restartGame}
                          data-testid="catcher-restart"
                          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-xs font-bold text-slate-100 transition hover:bg-white/10"
                        >
                          <RotateCcw size={14} />
                          Ulangi Level
                        </button>
                      </div>
                    </>
                  ) : null}

                  {ui.state === "lost" ? (
                    <>
                      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-amber-400/15 text-amber-300 ring-1 ring-inset ring-amber-300/25">
                        <Clock size={22} />
                      </span>
                      <p className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-300">
                        Waktu habis
                      </p>
                      <h3 className="mt-1 text-xl font-extrabold text-white">
                        Hampir berhasil!
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        Skor <strong className="text-white">{ui.score}</strong> dari target{" "}
                        {level.goal}. Arahkan balon lebih dekat ke kertas yang jatuh, lalu coba lagi.
                      </p>
                      <button
                        type="button"
                        onClick={restartGame}
                        data-testid="catcher-retry"
                        className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-400 via-fuchsia-400 to-cyan-300 text-sm font-extrabold text-slate-950 transition hover:brightness-110"
                      >
                        <RotateCcw size={15} />
                        Ulangi Level
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden items-center justify-between gap-2 sm:flex">
              <span className="rounded-full border border-white/10 bg-[#050816]/70 px-2.5 py-1 text-[10px] font-semibold text-slate-300 backdrop-blur">
                Balon (−) menarik sisi positif kertas yang terpolarisasi (+)
              </span>
              <span className="rounded-full border border-pink-300/20 bg-[#050816]/70 px-2.5 py-1 font-mono text-[10px] font-bold text-pink-200 backdrop-blur">
                {secondsLeft} dtk
              </span>
            </div>
          </div>

          <div className="mt-3 hidden flex-wrap items-center gap-2 text-[11px] text-slate-400 sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-pink-400" /> Balon bermuatan negatif
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" /> Sisi kertas terpolarisasi
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> Gaya tarik listrik
            </span>
          </div>
        </div>

        <aside className="min-w-0 space-y-4">
          <section className="lab-panel p-4 sm:p-5" aria-label="Pilih level">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-pink-300">
                <Trophy size={13} />
                Level Permainan
              </div>
              <span className="font-mono text-[10.5px] font-bold text-slate-400">
                {cleared}/3 selesai
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {LEVELS.map((item, index) => {
                const active = index === ui.levelIndex;
                const done = clearedSet.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectLevel(index)}
                    data-testid={`catcher-level-${item.id}`}
                    aria-pressed={active}
                    className={`relative rounded-xl border px-2 py-2.5 text-left transition ${
                      active
                        ? "border-pink-300/50 bg-pink-400/12 shadow-[0_0_0_1px_rgba(244,114,182,0.25)]"
                        : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span
                      className={`block font-mono text-[10px] font-bold ${
                        active ? "text-pink-200" : "text-slate-400"
                      }`}
                    >
                      Lv {item.id}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] font-extrabold text-white">
                      {item.name}
                    </span>
                    {done ? (
                      <CheckCircle2
                        size={12}
                        className="absolute right-1.5 top-1.5 text-emerald-300"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 flex items-start gap-2 text-[11.5px] leading-relaxed text-slate-400">
              <Wind size={13} className="mt-0.5 shrink-0 text-cyan-300" />
              <span>
                <span className="font-bold text-slate-200">{level.name}:</span>{" "}
                {level.tagline}. Target {level.goal} kertas dalam {level.duration} detik.
              </span>
            </p>
          </section>

          <section className="lab-panel p-4 sm:p-5" aria-label="Statistik permainan">
            <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-cyan-300">
              <Zap size={13} />
              Statistik
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="lab-panel-soft p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-400">
                  Skor
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-pink-200">
                  {ui.score}
                  <span className="text-[11px] font-bold text-slate-400">/{level.goal}</span>
                </p>
              </div>
              <div className="lab-panel-soft p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-400">
                  Sisa waktu
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-cyan-200">
                  {secondsLeft}
                  <span className="text-[11px] font-bold text-slate-400"> dtk</span>
                </p>
              </div>
              <div className="lab-panel-soft p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-400">
                  Rekor skor
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-amber-200">
                  {bestScore}
                </p>
              </div>
              <div className="lab-panel-soft p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-400">
                  Level
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-violet-200">
                  {level.id}
                  <span className="text-[11px] font-bold text-slate-400">/3</span>
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              <div>
                <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-300">
                  <span>Progres target</span>
                  <span className="font-mono text-pink-200">{Math.round(progressPercent)}%</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-pink-400 to-amber-300 transition-[width] duration-200"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-300">
                  <span>Waktu tersisa</span>
                  <span className="font-mono text-cyan-200">{secondsLeft} dtk</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-[width] duration-200 ${
                      timePercent < 25
                        ? "from-rose-500 to-amber-400"
                        : "from-cyan-400 to-sky-500"
                    }`}
                    style={{ width: `${timePercent}%` }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={restartGame}
              data-testid="catcher-restart-panel"
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-xs font-bold text-slate-100 transition hover:bg-white/10"
            >
              <RotateCcw size={14} />
              Ulangi Level {level.id}
            </button>
          </section>

          <section className="lab-panel p-4 sm:p-5" aria-label="Kontrol balon di layar">
            <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-pink-300">
              <MousePointer2 size={13} />
              Kontrol Layar
            </div>
            <div className="mt-3 flex items-center gap-4">
              <div className="grid shrink-0 grid-cols-3 gap-1.5">
                <span />
                <DPadButton
                  label="Naikkan balon"
                  icon={ArrowUp}
                  disabled={!playing}
                  onPress={(active) => setInput("up", active)}
                />
                <span />
                <DPadButton
                  label="Geser karakter ke kiri"
                  icon={ArrowLeft}
                  disabled={!playing}
                  onPress={(active) => setInput("left", active)}
                />
                <DPadButton
                  label="Turunkan balon"
                  icon={ArrowDown}
                  disabled={!playing}
                  onPress={(active) => setInput("down", active)}
                />
                <DPadButton
                  label="Geser karakter ke kanan"
                  icon={ArrowRight}
                  disabled={!playing}
                  onPress={(active) => setInput("right", active)}
                />
              </div>
              <div className="min-w-0 text-[11px] leading-relaxed text-slate-400">
                <p className="font-bold text-slate-200">Tiga cara menggerakkan:</p>
                <ul className="mt-1 space-y-0.5">
                  <li>• Mouse / sentuhan di kanvas</li>
                  <li>• Tombol arah di samping</li>
                  <li>• Tombol panah atau W A S D</li>
                </ul>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <ScienceSection
        paragraphs={[
          "Saat balon digosokkan ke rambut atau kain, balon menangkap elektron sehingga bermuatan negatif. Potongan kertas di sekitarnya tetap netral — jumlah muatan positif dan negatifnya sama.",
          "Namun, medan listrik balon mendorong elektron-elektron di dalam kertas menjauh (terpolarisasi). Sisi kertas yang menghadap balon menjadi lebih positif, sedangkan sisi yang jauh darinya menjadi lebih negatif.",
          "Muatan positif di sisi dekat balon tertarik oleh balon, sedangkan muatan negatif di sisi jauh ditolak. Karena sisi dekat lebih dekat ke balon, gaya tariknya lebih besar daripada gaya tolaknya (ingat F ∝ 1/r²). Hasilnya, kertas netral ikut tertarik dan melompat ke balon.",
        ]}
        points={[
          {
            title: "Polarisasi",
            text: "Benda netral tetap netral, tetapi muatannya terpisah sementara oleh medan listrik benda bermuatan di dekatnya.",
          },
          {
            title: "Kenapa tertarik?",
            text: "Gaya tarik pada muatan induksi yang lebih dekat selalu mengalahkan gaya tolak pada muatan yang lebih jauh.",
          },
          {
            title: "Balon negatif",
            text: "Balon menangkap elektron dari kain atau rambut; tanda − menunjukkan kelebihan elektron di permukaannya.",
          },
          {
            title: "Setelah menempel",
            text: "Kertas menempel karena tarikan elektrostatik. Jika menyentuh balon, sebagian muatan dapat berpindah ke kertas.",
          },
        ]}
        formulas={[
          { label: "Gaya tarik listrik (Coulomb)", tex: "F = k\\,\\frac{|q_1 q_2|}{r^2}" },
          { label: "Kuat medan listrik balon", tex: "E = k\\,\\frac{|q|}{r^2}" },
        ]}
        observation={observation}
      />
    </div>
  );
}

function DPadButton({
  label,
  icon: Icon,
  disabled,
  onPress,
}: {
  label: string;
  icon: typeof ArrowUp;
  disabled?: boolean;
  onPress: (active: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        onPress(true);
      }}
      onPointerUp={() => onPress(false)}
      onPointerCancel={() => onPress(false)}
      onLostPointerCapture={() => onPress(false)}
      onContextMenu={(event) => event.preventDefault()}
      className="grid h-11 w-11 touch-none select-none place-items-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-100 transition hover:border-pink-300/40 hover:bg-pink-400/15 active:scale-95 active:bg-pink-400/25 disabled:cursor-not-allowed disabled:opacity-35"
    >
      <Icon size={17} />
    </button>
  );
}
