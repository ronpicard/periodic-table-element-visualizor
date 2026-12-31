import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Plane,
  Vector3,
} from 'three';
import { buildIsosurface, type SurfaceMesh } from '@/shared/lib/isosurface';
import {
  buildRadialTable,
  createWavefunction,
  ORBITAL_SHAPES,
  radiusContaining,
  sampleOrbital,
} from '@/shared/lib/orbitals';

export type OrbitalStyle = 'surface' | 'cloud';

export const POSITIVE_COLOR = '#ffb35c';
export const NEGATIVE_COLOR = '#5cc8ff';
export const ORBITAL_RADIUS = 4;

const POINTS = 16000;
const RESOLUTION = 60;

/** Quarter or eighth turns that face each orbital's lobes to the viewer. */
const TURNS: Record<string, number> = {
  py: Math.PI / 2,
  dyz: Math.PI / 2,
  'fyz²': Math.PI / 2,
  'fy(3x²−y²)': Math.PI / 2,
  dxy: Math.PI / 4,
  fxyz: Math.PI / 4,
};

// Removes the half nearest the starting viewpoint.
const CUT = [new Plane(new Vector3(0, 0, -1), 0)];

/** Orbital axes put z up; Three.js puts y up. */
function toScene(source: Float32Array, scale: number): Float32Array {
  const result = new Float32Array(source.length);
  for (let i = 0; i < source.length; i += 3) {
    result[i] = source[i] * scale;
    result[i + 1] = source[i + 2] * scale;
    result[i + 2] = -source[i + 1] * scale;
  }
  return result;
}

function useDisposable<T extends { dispose: () => void }>(create: () => T, deps: unknown[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const item = useMemo(create, deps);
  useEffect(() => () => item.dispose(), [item]);
  return item;
}

function meshGeometry({ positions, normals }: SurfaceMesh, scale: number) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(toScene(positions, scale), 3));
  geometry.setAttribute('normal', new BufferAttribute(toScene(normals, 1), 3));
  return geometry;
}

function AxisLabel({ text, position }: { text: string; position: [number, number, number] }) {
  const texture = useDisposable(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d');
    if (context) {
      context.font = '600 44px sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#c4d0d3';
      context.fillText(text, 32, 34);
    }
    return new CanvasTexture(canvas);
  }, [text]);
  return (
    <sprite position={position} scale={0.55}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

function Axis({ text, end }: { text: string; end: [number, number, number] }) {
  const geometry = useDisposable(() => {
    const line = new BufferGeometry();
    line.setFromPoints([new Vector3(...end).negate(), new Vector3(...end)]);
    return line;
  }, end);
  return (
    <>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color="#7d9097" transparent opacity={0.55} />
      </lineSegments>
      <AxisLabel text={text} position={end.map((v) => v * 1.07) as [number, number, number]} />
    </>
  );
}

interface OrbitalModelProps {
  n: number;
  l: number;
  /** Which of the 2l + 1 orientations to draw. */
  orientation: number;
  look: OrbitalStyle;
  cut: boolean;
}

export function OrbitalModel({ n, l, orientation, look, cut }: OrbitalModelProps) {
  const invalidate = useThree((three) => three.invalidate);
  const shape = ORBITAL_SHAPES[l][orientation];

  const { sample, extent, scale } = useMemo(() => {
    const table = buildRadialTable(n, l);
    const reach = radiusContaining(table, 0.985);
    return {
      sample: sampleOrbital(n, l, shape, POINTS),
      extent: reach * 1.12,
      scale: (ORBITAL_RADIUS * 0.86) / reach,
    };
  }, [n, l, shape]);

  const cloud = useDisposable(() => {
    const geometry = new BufferGeometry();
    const colors = new Float32Array(sample.positions.length);
    const [positive, negative] = [new Color(POSITIVE_COLOR), new Color(NEGATIVE_COLOR)];
    sample.signs.forEach((sign, i) => (sign > 0 ? positive : negative).toArray(colors, i * 3));
    geometry.setAttribute('position', new BufferAttribute(toScene(sample.positions, scale), 3));
    geometry.setAttribute('color', new BufferAttribute(colors, 3));
    return geometry;
  }, [sample, scale]);

  const surfaces = useMemo(() => {
    if (look !== 'surface') return null;
    const field = createWavefunction(n, l, shape, extent);
    const build = (sign: number) =>
      meshGeometry(
        buildIsosurface((x, y, z) => sign * field(x, y, z), sample.threshold, extent, RESOLUTION),
        scale,
      );
    return [build(1), build(-1)] as const;
  }, [look, n, l, shape, extent, sample, scale]);
  useEffect(() => () => surfaces?.forEach((geometry) => geometry.dispose()), [surfaces]);
  useEffect(() => invalidate(), [invalidate, cloud, surfaces, cut]);

  const clippingPlanes = cut ? CUT : null;
  return (
    <group rotation={[0, TURNS[shape.label] ?? 0, 0]}>
      <Axis text="x" end={[ORBITAL_RADIUS, 0, 0]} />
      <Axis text="y" end={[0, 0, -ORBITAL_RADIUS]} />
      <Axis text="z" end={[0, ORBITAL_RADIUS, 0]} />
      {surfaces ? (
        surfaces.map((geometry, i) => (
          <mesh key={i} geometry={geometry}>
            <meshStandardMaterial
              color={i === 0 ? POSITIVE_COLOR : NEGATIVE_COLOR}
              roughness={0.42}
              side={DoubleSide}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
        ))
      ) : (
        <points geometry={cloud}>
          <pointsMaterial
            size={0.055}
            vertexColors
            transparent
            opacity={0.7}
            depthWrite={false}
            clippingPlanes={clippingPlanes}
          />
        </points>
      )}
    </group>
  );
}
