import { createRandom, type Vec3 } from '@/shared/lib/orbitals';

export const NUCLEUS_RADIUS = 0.95;

export const shellRadius = (index: number) => 1.75 + index * 0.82;

/** Each shell tips a little differently, so rings never hide each other. */
export const shellTilt = (index: number): Vec3 => [
  0.16 * Math.sin(index * 2.1),
  0,
  0.2 * Math.cos(index * 1.7),
];

/** Inner electrons circle faster, by Bohr's 1/n³ rule softened for viewing. */
export const shellSpeed = (index: number) => 0.9 / (index + 1) ** 0.8;

/** Packs protons and neutrons into a ball, thoroughly mixed. */
export function packNucleus(protons: number, neutrons: number) {
  const total = protons + neutrons;
  const size = Math.min(0.3, NUCLEUS_RADIUS / Math.cbrt(total / 0.62));
  const ball = total === 1 ? 0 : size * Math.cbrt(total / 0.62) - size * 0.8;
  const spots: Vec3[] = Array.from({ length: total }, (_, i) => {
    const t = (i + 0.5) / total;
    const r = ball * Math.cbrt(t);
    // Two unrelated irrational steps spread the balls evenly in every direction.
    const z = 1 - 2 * ((i * 0.7548776662 + 0.5) % 1);
    const angle = i * 0.5698402911 * Math.PI * 2;
    const ring = Math.sqrt(1 - z * z);
    return [r * ring * Math.cos(angle), r * ring * Math.sin(angle), r * z];
  });
  const random = createRandom(total);
  for (let i = total - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  return { size, protons: spots.slice(0, protons), neutrons: spots.slice(protons) };
}
