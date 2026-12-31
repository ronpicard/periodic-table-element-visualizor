import { useMemo } from 'react';
import { buildRadialTable, radialNodes, radialProbability, radiusContaining } from '@/shared/lib/orbitals';

const WIDTH = 320;
const HEIGHT = 84;
const BASE = 62;

/** How likely the electron is to be at each distance from the nucleus. */
export function RadialPlot({ n, l }: { n: number; l: number }) {
  const { path, nodes, reach } = useMemo(() => {
    const reach = radiusContaining(buildRadialTable(n, l), 0.995);
    const values = Array.from({ length: 241 }, (_, i) => radialProbability(n, l, (i / 240) * reach));
    const peak = Math.max(...values);
    const points = values.map(
      (value, i) => `${((i / 240) * WIDTH).toFixed(1)} ${(BASE - (value / peak) * (BASE - 6)).toFixed(1)}`,
    );
    return {
      reach,
      path: `M0 ${BASE}L${points.join('L')}L${WIDTH} ${BASE}Z`,
      nodes: radialNodes(n, l).map((r) => (r / reach) * WIDTH),
    };
  }, [n, l]);

  return (
    <figure className="radial">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Chance of finding the electron at each distance, out to ${reach.toFixed(0)} Bohr radii, with ${nodes.length} gaps.`}
      >
        <path d={path} />
        {nodes.map((x) => (
          <line key={x} x1={x} x2={x} y1={4} y2={BASE} />
        ))}
        <text x={0} y={HEIGHT - 6}>
          Nucleus
        </text>
        <text x={WIDTH} y={HEIGHT - 6} textAnchor="end">
          {reach.toFixed(0)} Bohr radii
        </text>
      </svg>
      <figcaption>Chance of finding the electron at each distance</figcaption>
    </figure>
  );
}
