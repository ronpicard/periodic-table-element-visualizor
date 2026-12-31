import { describe, expect, it } from 'vitest';
import { buildIsosurface } from './isosurface';
import {
  buildRadialTable,
  createWavefunction,
  ORBITAL_SHAPES,
  radialNodes,
  radialWave,
  radiusContaining,
  sampleOrbital,
} from './orbitals';

const PAIRS = [1, 2, 3, 4, 5, 6, 7].flatMap((n) =>
  [0, 1, 2, 3].filter((l) => l < n).map((l) => [n, l] as const),
);

describe('radial waves', () => {
  it.each(PAIRS)('n=%i l=%i is normalised with n − l − 1 nodes', (n, l) => {
    const { cumulative } = buildRadialTable(n, l);
    expect(cumulative[cumulative.length - 1]).toBeCloseTo(1, 3);
    expect(radialNodes(n, l)).toHaveLength(n - l - 1);
  });

  it('matches textbook values', () => {
    expect(radialWave(1, 0, 0)).toBeCloseTo(2, 10);
    expect(radialNodes(2, 0)[0]).toBeCloseTo(2, 3);
    expect(radialNodes(3, 0)[0]).toBeCloseTo((9 - 3 * Math.sqrt(3)) / 2, 2);
    expect(radialNodes(3, 1)[0]).toBeCloseTo(6, 2);
    // The 90% radius of 1s solves exp(-2r)(1 + 2r + 2r²) = 0.1.
    expect(radiusContaining(buildRadialTable(1, 0), 0.9)).toBeCloseTo(2.661, 2);
  });
});

describe('angular shapes', () => {
  it('has one, three, five and seven orbitals', () => {
    expect(ORBITAL_SHAPES.map((set) => set.length)).toEqual([1, 3, 5, 7]);
  });

  it('are orthogonal and normalised over the sphere', () => {
    const shapes = ORBITAL_SHAPES.flat();
    const steps = 120;
    const overlap = shapes.map(() => shapes.map(() => 0));
    for (let i = 0; i < steps; i += 1) {
      const z = ((i + 0.5) / steps) * 2 - 1;
      const ring = Math.sqrt(1 - z * z);
      for (let j = 0; j < steps; j += 1) {
        const phi = (2 * Math.PI * j) / steps;
        const values = shapes.map((s) => s.angular(ring * Math.cos(phi), ring * Math.sin(phi), z));
        const area = (4 * Math.PI) / steps ** 2;
        values.forEach((a, m) => values.forEach((b, n) => (overlap[m][n] += a * b * area)));
      }
    }
    overlap.forEach((line, m) =>
      line.forEach((value, n) => expect(value).toBeCloseTo(m === n ? 1 : 0, 2)),
    );
  });
});

describe('orbital drawing', () => {
  it('samples both signs of a p orbital evenly and none on its nodal plane', () => {
    const { positions, signs } = sampleOrbital(2, 1, ORBITAL_SHAPES[1][0], 6000);
    expect(Math.abs(signs.reduce((a, b) => a + b, 0)) / 6000).toBeLessThan(0.05);
    signs.forEach((sign, i) => expect(Math.sign(positions[i * 3 + 2])).toBe(-Math.sign(-sign)));
  });

  it('draws a surface that sits on the 90% contour', () => {
    const shape = ORBITAL_SHAPES[0][0];
    const { threshold } = sampleOrbital(1, 0, shape, 20000);
    const field = createWavefunction(1, 0, shape, 4);
    const { positions, normals } = buildIsosurface(field, threshold, 4, 24);
    expect(positions.length).toBeGreaterThan(1000);
    expect(positions.length).toBe(normals.length);
    for (let i = 0; i < positions.length; i += 3) {
      const [x, y, z] = positions.subarray(i, i + 3);
      const r = Math.hypot(x, y, z);
      expect(Math.abs(r - 2.66)).toBeLessThan(0.15);
      expect((x * normals[i] + y * normals[i + 1] + z * normals[i + 2]) / r).toBeGreaterThan(0.95);
    }
    // Every triangle faces outward, or lighting speckles.
    for (let i = 0; i < positions.length; i += 9) {
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = positions.subarray(i, i + 9);
      const volume =
        ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
      expect(volume).toBeGreaterThanOrEqual(-1e-6);
    }
  });
});
