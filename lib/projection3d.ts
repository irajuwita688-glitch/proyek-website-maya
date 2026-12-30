export type Camera = { yaw: number; pitch: number };
export type ProjectedPoint = { x: number; y: number; scale: number };

/** Batas dunia (cm) pada bidang lantai hologram, berpusat di (0, 0). */
export type WorldBounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

export type PlanePoint = { x: number; z: number };

export const WORLD_BOUNDS: WorldBounds = {
  minX: -18,
  maxX: 18,
  minZ: -12,
  maxZ: 12,
};

/**
 * Proyeksi perspektif sederhana untuk bidang datar y = 0 (lantai hologram).
 * Kamera mengorbit objek: yaw memutar terhadap sumbu vertikal, pitch
 * mencondongkan pandangan dari atas. y adalah ketinggian di atas lantai.
 */
export type Projector = {
  project: (x: number, y: number, z: number) => ProjectedPoint;
  /** Kembalikan titik (x, z) di lantai (y = 0) dari koordinat piksel CSS. */
  unprojectPlane: (px: number, py: number) => PlanePoint | null;
  pxPerCm: number;
  originX: number;
  originY: number;
};

const CAMERA_DISTANCE = 58;
/** Ketinggian tertinggi yang ikut diperhitungkan saat memaskan skala. */
const LIFT_SAMPLE = 8;

export const DEFAULT_CAMERA: Camera = { yaw: -0.42, pitch: 0.6 };
export const CAMERA_LIMITS = {
  minYaw: -1.05,
  maxYaw: 1.05,
  minPitch: 0.34,
  maxPitch: 1.06,
};

export function clampCamera(camera: Camera): Camera {
  return {
    yaw: Math.min(CAMERA_LIMITS.maxYaw, Math.max(CAMERA_LIMITS.minYaw, camera.yaw)),
    pitch: Math.min(
      CAMERA_LIMITS.maxPitch,
      Math.max(CAMERA_LIMITS.minPitch, camera.pitch),
    ),
  };
}

export function createProjector(
  width: number,
  height: number,
  camera: Camera,
  bounds: WorldBounds = WORLD_BOUNDS,
): Projector {
  const D = CAMERA_DISTANCE;
  const cosY = Math.cos(camera.yaw);
  const sinY = Math.sin(camera.yaw);
  const cosP = Math.cos(camera.pitch);
  const sinP = Math.sin(camera.pitch);

  const raw = (x: number, y: number, z: number) => {
    const xr = x * cosY - z * sinY;
    const zr = x * sinY + z * cosY;
    const up = y * cosP - zr * sinP;
    const depth = Math.max(12, D - (y * sinP + zr * cosP));
    return { X: (xr * D) / depth, Y: (up * D) / depth };
  };

  // Paskan skala dan pusat agar seluruh lantai + objek melayang masuk kanvas.
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const samples = 4;
  for (let i = 0; i <= samples; i += 1) {
    for (let j = 0; j <= samples; j += 1) {
      const x = bounds.minX + ((bounds.maxX - bounds.minX) * i) / samples;
      const z = bounds.minZ + ((bounds.maxZ - bounds.minZ) * j) / samples;
      for (const y of [0, LIFT_SAMPLE]) {
        const p = raw(x, y, z);
        if (p.X < minX) minX = p.X;
        if (p.X > maxX) maxX = p.X;
        if (p.Y < minY) minY = p.Y;
        if (p.Y > maxY) maxY = p.Y;
      }
    }
  }

  const padX = Math.min(22, width * 0.045);
  const padTop = Math.min(54, height * 0.12);
  const padBottom = Math.min(24, height * 0.055);
  const availW = Math.max(40, width - padX * 2);
  const availH = Math.max(40, height - padTop - padBottom);
  const pxPerCm = Math.min(
    availW / (maxX - minX),
    availH / (maxY - minY),
  );
  const usedW = (maxX - minX) * pxPerCm;
  const usedH = (maxY - minY) * pxPerCm;
  const left = padX + (availW - usedW) / 2;
  const top = padTop + (availH - usedH) / 2;
  const originX = left - minX * pxPerCm;
  const originY = top + maxY * pxPerCm;

  const project = (x: number, y: number, z: number): ProjectedPoint => {
    const xr = x * cosY - z * sinY;
    const zr = x * sinY + z * cosY;
    const up = y * cosP - zr * sinP;
    const depth = Math.max(8, D - (y * sinP + zr * cosP));
    const k = (pxPerCm * D) / depth;
    return {
      x: originX + xr * k,
      y: originY - up * k,
      scale: k,
    };
  };

  const unprojectPlane = (px: number, py: number): PlanePoint | null => {
    if (sinP < 1e-4) return null;
    const q = (py - originY) / (pxPerCm * D * sinP);
    const denominator = 1 + q * cosP;
    if (denominator <= 0.05) return null;
    const zr = (q * D) / denominator;
    const depth = D - zr * cosP;
    if (depth <= 4) return null;
    const xr = ((px - originX) / pxPerCm) * (depth / D);
    return {
      x: xr * cosY + zr * sinY,
      z: -xr * sinY + zr * cosY,
    };
  };

  return { project, unprojectPlane, pxPerCm, originX, originY };
}
