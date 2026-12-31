import type { Vec3 } from './orbitals';

export interface SurfaceMesh {
  positions: Float32Array;
  normals: Float32Array;
}

// Each grid cube splits into six tetrahedra around its main diagonal.
const TETRAHEDRA = [
  [0, 5, 1, 6],
  [0, 1, 2, 6],
  [0, 2, 3, 6],
  [0, 3, 7, 6],
  [0, 7, 4, 6],
  [0, 4, 5, 6],
];
const CORNERS: Vec3[] = [
  [0, 0, 0],
  [1, 0, 0],
  [1, 1, 0],
  [0, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [1, 1, 1],
  [0, 1, 1],
];

/** Triangles where field = level, inside a cube of half-width `extent`. */
export function buildIsosurface(
  field: (x: number, y: number, z: number) => number,
  level: number,
  extent: number,
  resolution: number,
): SurfaceMesh {
  const size = resolution + 1;
  const step = (2 * extent) / resolution;
  const at = (i: number) => i * step - extent;
  const values = new Float32Array(size ** 3);
  for (let i = 0, index = 0; i < size; i += 1)
    for (let j = 0; j < size; j += 1)
      for (let k = 0; k < size; k += 1, index += 1) values[index] = field(at(i), at(j), at(k)) - level;

  const positions: number[] = [];
  const normals: number[] = [];
  const offsets = CORNERS.map(([x, y, z]) => x * size * size + y * size + z);
  const e = step * 0.25;

  const outward = ([x, y, z]: Vec3): Vec3 => {
    // The normal points out of the region, against the gradient.
    const gx = field(x - e, y, z) - field(x + e, y, z);
    const gy = field(x, y - e, z) - field(x, y + e, z);
    const gz = field(x, y, z - e) - field(x, y, z + e);
    const length = Math.hypot(gx, gy, gz) || 1;
    return [gx / length, gy / length, gz / length];
  };

  // Every triangle winds counter-clockwise seen from outside.
  const pushTriangle = (a: Vec3, b: Vec3, c: Vec3) => {
    const [u, v] = [b, c].map((p) => [p[0] - a[0], p[1] - a[1], p[2] - a[2]]);
    const facing = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const vertices = [a, b, c].map((point) => ({ point, normal: outward(point) }));
    const agreement = vertices.reduce(
      (sum, { normal }) => sum + facing[0] * normal[0] + facing[1] * normal[1] + facing[2] * normal[2],
      0,
    );
    if (agreement < 0) vertices.reverse();
    for (const { point, normal } of vertices) {
      positions.push(...point);
      normals.push(...normal);
    }
  };

  for (let i = 0; i < resolution; i += 1)
    for (let j = 0; j < resolution; j += 1)
      for (let k = 0; k < resolution; k += 1) {
        const base = (i * size + j) * size + k;
        let above = 0;
        for (const offset of offsets) if (values[base + offset] > 0) above += 1;
        if (above === 0 || above === 8) continue;

        const point = (corner: number): Vec3 => [
          at(i + CORNERS[corner][0]),
          at(j + CORNERS[corner][1]),
          at(k + CORNERS[corner][2]),
        ];
        const cross = (a: number, b: number): Vec3 => {
          const [va, vb] = [values[base + offsets[a]], values[base + offsets[b]]];
          const t = va / (va - vb);
          const [pa, pb] = [point(a), point(b)];
          return [
            pa[0] + (pb[0] - pa[0]) * t,
            pa[1] + (pb[1] - pa[1]) * t,
            pa[2] + (pb[2] - pa[2]) * t,
          ];
        };

        for (const tetrahedron of TETRAHEDRA) {
          const inside = tetrahedron.filter((v) => values[base + offsets[v]] > 0);
          const outside = tetrahedron.filter((v) => values[base + offsets[v]] <= 0);
          if (inside.length === 0 || outside.length === 0) continue;
          if (inside.length === 2) {
            const [a, b] = inside;
            const [p, q] = outside;
            const quad = [cross(a, p), cross(a, q), cross(b, q), cross(b, p)];
            pushTriangle(quad[0], quad[1], quad[2]);
            pushTriangle(quad[0], quad[2], quad[3]);
          } else {
            const [tip, rest] = inside.length === 1 ? [inside[0], outside] : [outside[0], inside];
            pushTriangle(cross(tip, rest[0]), cross(tip, rest[1]), cross(tip, rest[2]));
          }
        }
      }

  return { positions: new Float32Array(positions), normals: new Float32Array(normals) };
}
