/**
 * Hydrogen-like orbitals: exact solutions for one electron around a nucleus.
 * Distances are in Bohr radii with nuclear charge 1.
 */

export type Vec3 = [number, number, number];

export interface OrbitalShape {
  label: string;
  /** Normalised real spherical harmonic on the unit sphere. */
  angular: (x: number, y: number, z: number) => number;
}

const c = (value: number) => Math.sqrt(value / Math.PI);

export const ORBITAL_SHAPES: OrbitalShape[][] = [
  [{ label: 's', angular: () => c(1 / 4) }],
  [
    { label: 'pz', angular: (_x, _y, z) => c(3 / 4) * z },
    { label: 'px', angular: (x) => c(3 / 4) * x },
    { label: 'py', angular: (_x, y) => c(3 / 4) * y },
  ],
  [
    { label: 'dz²', angular: (_x, _y, z) => c(5 / 16) * (3 * z * z - 1) },
    { label: 'dxz', angular: (x, _y, z) => c(15 / 4) * x * z },
    { label: 'dyz', angular: (_x, y, z) => c(15 / 4) * y * z },
    { label: 'dxy', angular: (x, y) => c(15 / 4) * x * y },
    { label: 'dx²−y²', angular: (x, y) => c(15 / 16) * (x * x - y * y) },
  ],
  [
    { label: 'fz³', angular: (_x, _y, z) => c(7 / 16) * z * (5 * z * z - 3) },
    { label: 'fxz²', angular: (x, _y, z) => c(21 / 32) * x * (5 * z * z - 1) },
    { label: 'fyz²', angular: (_x, y, z) => c(21 / 32) * y * (5 * z * z - 1) },
    { label: 'fxyz', angular: (x, y, z) => c(105 / 4) * x * y * z },
    { label: 'fz(x²−y²)', angular: (x, y, z) => c(105 / 16) * z * (x * x - y * y) },
    { label: 'fx(x²−3y²)', angular: (x, y) => c(35 / 32) * x * (x * x - 3 * y * y) },
    { label: 'fy(3x²−y²)', angular: (x, y) => c(35 / 32) * y * (3 * x * x - y * y) },
  ],
];

function factorial(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i += 1) result *= i;
  return result;
}

/** Generalised Laguerre polynomial, by the standard recurrence. */
function laguerre(k: number, alpha: number, x: number): number {
  let previous = 1;
  if (k === 0) return previous;
  let current = 1 + alpha - x;
  for (let i = 1; i < k; i += 1) {
    const next = ((2 * i + 1 + alpha - x) * current - (i + alpha) * previous) / (i + 1);
    previous = current;
    current = next;
  }
  return current;
}

/** Radial wavefunction R(r) for principal number n and angular number l. */
export function radialWave(n: number, l: number, r: number): number {
  const rho = (2 * r) / n;
  const norm = Math.sqrt(((2 / n) ** 3 * factorial(n - l - 1)) / (2 * n * factorial(n + l)));
  return norm * Math.exp(-rho / 2) * rho ** l * laguerre(n - l - 1, 2 * l + 1, rho);
}

/** Chance per unit distance of finding the electron at radius r. */
export const radialProbability = (n: number, l: number, r: number) =>
  (r * radialWave(n, l, r)) ** 2;

export interface RadialTable {
  step: number;
  /** Cumulative chance of being inside each radius. */
  cumulative: Float64Array;
}

export function buildRadialTable(n: number, l: number, steps = 3000): RadialTable {
  const limit = 4 * n * n + 12;
  const step = limit / steps;
  const cumulative = new Float64Array(steps + 1);
  for (let i = 1; i <= steps; i += 1) {
    cumulative[i] = cumulative[i - 1] + radialProbability(n, l, (i - 0.5) * step) * step;
  }
  return { step, cumulative };
}

/** Radius that holds the given share of the probability. */
export function radiusContaining({ step, cumulative }: RadialTable, share: number): number {
  const target = share * cumulative[cumulative.length - 1];
  let low = 0;
  let high = cumulative.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (cumulative[middle] < target) low = middle;
    else high = middle;
  }
  const span = cumulative[high] - cumulative[low] || 1;
  return (low + (target - cumulative[low]) / span) * step;
}

/** Radii of the spheres on which the electron is never found. */
export function radialNodes(n: number, l: number): number[] {
  const { step, cumulative } = buildRadialTable(n, l);
  const nodes: number[] = [];
  for (let i = 1; i < cumulative.length - 1 && nodes.length < n - l - 1; i += 1) {
    const [a, b] = [radialWave(n, l, i * step), radialWave(n, l, (i + 1) * step)];
    if (a !== 0 && a * b <= 0) nodes.push((i + a / (a - b)) * step);
  }
  return nodes;
}

/** Small seeded generator, so a given orbital always looks the same. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface OrbitalSample {
  /** x, y, z triples in Bohr radii. */
  positions: Float32Array;
  /** Sign of the wavefunction at each point: 1 or −1. */
  signs: Int8Array;
  /** |ψ| exceeds this at 90% of the sampled points. */
  threshold: number;
}

/** Places points where an electron would be found, by |ψ|². */
export function sampleOrbital(n: number, l: number, shape: OrbitalShape, count: number): OrbitalSample {
  const random = createRandom(n * 100 + l * 10 + ORBITAL_SHAPES[l].indexOf(shape));
  const table = buildRadialTable(n, l);
  const positions = new Float32Array(count * 3);
  const signs = new Int8Array(count);
  const amplitude = new Float64Array(count);

  let peak = 0;
  for (let i = 0; i < 4000; i += 1) {
    const [x, y, z] = randomDirection(random);
    peak = Math.max(peak, shape.angular(x, y, z) ** 2);
  }
  peak *= 1.05;

  for (let i = 0; i < count; i += 1) {
    const r = radiusContaining(table, random());
    let direction = randomDirection(random);
    let value = shape.angular(...direction);
    while (random() * peak > value * value) {
      direction = randomDirection(random);
      value = shape.angular(...direction);
    }
    const psi = value * radialWave(n, l, r);
    positions.set([direction[0] * r, direction[1] * r, direction[2] * r], i * 3);
    signs[i] = psi < 0 ? -1 : 1;
    amplitude[i] = Math.abs(psi);
  }

  amplitude.sort();
  return { positions, signs, threshold: amplitude[Math.floor(count * 0.1)] };
}

function randomDirection(random: () => number): Vec3 {
  const z = 2 * random() - 1;
  const angle = 2 * Math.PI * random();
  const ring = Math.sqrt(1 - z * z);
  return [ring * Math.cos(angle), ring * Math.sin(angle), z];
}

/** ψ at any point, with the radial part read from a table for speed. */
export function createWavefunction(n: number, l: number, shape: OrbitalShape, extent: number) {
  const steps = 4000;
  const limit = extent * 1.8;
  const radial = Float64Array.from({ length: steps + 2 }, (_, i) =>
    radialWave(n, l, (i / steps) * limit),
  );
  return (x: number, y: number, z: number): number => {
    const r = Math.hypot(x, y, z);
    if (r >= limit) return 0;
    const t = (r / limit) * steps;
    const i = Math.floor(t);
    const value = radial[i] + (radial[i + 1] - radial[i]) * (t - i);
    return r < 1e-9
      ? l === 0 ? value * shape.angular(0, 0, 1) : 0
      : value * shape.angular(x / r, y / r, z / r);
  };
}
