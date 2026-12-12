export const K_COULOMB = 8.99e9;

export type Point = { x: number; y: number };

/** A point charge. `q` is expressed in microcoulombs (µC). */
export type Charge = Point & {
  id: string;
  q: number;
};

export type FieldVector = {
  ex: number;
  ey: number;
  magnitude: number;
  angle: number;
};

/** Coulomb force magnitude in newtons. Charges in µC, distance in cm. */
export function coulombForce(q1: number, q2: number, rCm: number) {
  if (rCm <= 0) return 0;
  const rM = rCm / 100;
  return (K_COULOMB * Math.abs(q1 * q2) * 1e-12) / (rM * rM);
}

/** Electric field (N/C) at a point expressed in cm. Charges in µC at cm positions. */
export function electricField(point: Point, charges: Charge[]): FieldVector {
  let ex = 0;
  let ey = 0;

  for (const charge of charges) {
    const dx = (point.x - charge.x) / 100;
    const dy = (point.y - charge.y) / 100;
    const r2 = dx * dx + dy * dy;
    if (r2 < 1e-10) continue;
    const r = Math.sqrt(r2);
    const magnitude = (K_COULOMB * (charge.q * 1e-6)) / r2;
    ex += (magnitude * dx) / r;
    ey += (magnitude * dy) / r;
  }

  const magnitude = Math.hypot(ex, ey);
  return {
    ex,
    ey,
    magnitude,
    angle: Math.atan2(ey, ex),
  };
}

/** Electric potential (volt) at a point expressed in cm. */
export function electricPotential(point: Point, charges: Charge[]) {
  return charges.reduce((total, charge) => {
    const dx = (point.x - charge.x) / 100;
    const dy = (point.y - charge.y) / 100;
    const r = Math.hypot(dx, dy);
    if (r < 1e-6) return total;
    return total + (K_COULOMB * (charge.q * 1e-6)) / r;
  }, 0);
}

/**
 * Length (px) used to draw force arrows. A logarithmic scale keeps both very
 * weak and very strong forces visible on a projector.
 */
export function forceArrowLength(force: number) {
  if (force <= 0) return 0;
  return Math.min(170, Math.max(28, 26 + 54 * Math.log10(force / 0.01 + 1)));
}

export type FieldLine = {
  points: Point[];
  /** True when the polyline is already ordered along the field direction. */
  forward: boolean;
};

/**
 * Trace a field line from a seed point. `direction` 1 follows the field,
 * -1 walks against it (used to grow lines out of negative charges).
 */
export function traceFieldLine(
  seed: Point,
  charges: Charge[],
  bounds: { width: number; height: number },
  direction: 1 | -1,
  stepCm = 0.14,
  maxSteps = 2200,
): Point[] {
  const points: Point[] = [{ ...seed }];
  let current = { ...seed };

  for (let i = 0; i < maxSteps; i += 1) {
    const field = electricField(current, charges);
    if (field.magnitude < 1e-6) break;

    const nx = (field.ex / field.magnitude) * direction;
    const ny = (field.ey / field.magnitude) * direction;
    const next = { x: current.x + nx * stepCm, y: current.y + ny * stepCm };

    if (
      next.x < 0 ||
      next.y < 0 ||
      next.x > bounds.width ||
      next.y > bounds.height
    ) {
      break;
    }

    let landedOnCharge = false;
    for (const charge of charges) {
      if (Math.hypot(next.x - charge.x, next.y - charge.y) < 0.42) {
        points.push({ x: charge.x, y: charge.y });
        landedOnCharge = true;
        break;
      }
    }

    points.push(next);
    current = next;

    if (landedOnCharge) break;
  }

  return points;
}

/**
 * Build a set of field lines for a configuration. Positive charges emit lines
 * (traced forward); if there are no positive charges, negative charges are used
 * as seeds and traced backwards.
 */
export function buildFieldLines(
  charges: Charge[],
  bounds: { width: number; height: number },
  density = 1,
): FieldLine[] {
  const hasPositive = charges.some((charge) => charge.q > 0);
  const seeds = charges.filter((charge) =>
    hasPositive ? charge.q > 0 : charge.q < 0,
  );
  const lines: FieldLine[] = [];

  for (const charge of seeds) {
    const count = Math.min(
      22,
      Math.max(7, Math.round(Math.abs(charge.q) * 1.4 * density) + 6),
    );
    const radius = 0.85;

    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + 0.18;
      const seed = {
        x: charge.x + Math.cos(angle) * radius,
        y: charge.y + Math.sin(angle) * radius,
      };
      const direction = charge.q > 0 ? 1 : -1;
      const points = traceFieldLine(seed, charges, bounds, direction);
      if (points.length > 4) {
        lines.push({ points, forward: direction === 1 });
      }
    }
  }

  return lines;
}

/** Format a charge for display, e.g. "+6 µC". */
export function formatCharge(q: number) {
  const rounded = Math.round(q * 10) / 10;
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded.toLocaleString("id-ID", {
    maximumFractionDigits: 1,
  })} µC`;
}

/** Short human readable direction between two charges. */
export function interactionLabel(q1: number, q2: number) {
  if (q1 === 0 || q2 === 0) return "Tidak ada gaya listrik";
  return q1 * q2 > 0 ? "Tolak-menolak" : "Tarik-menarik";
}
