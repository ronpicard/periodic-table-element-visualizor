import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferAttribute,
  Color,
  DynamicDrawUsage,
  Object3D,
  Vector3,
} from 'three';
import type { InstancedMesh } from 'three';
import type { ElectronOrbitLayout } from '@/shared/lib/atom-structure';
import type { AtomMotionRef } from './atom-motion';

const TRAIL_SEGMENTS = 18;
const ELECTRON_COLOR = '#ff857a';

interface ElectronParticlesProps {
  orbits: ElectronOrbitLayout[];
  shellIndex: number;
  motion: AtomMotionRef;
  trails: boolean;
}

export function ElectronParticles({
  orbits,
  shellIndex,
  motion,
  trails,
}: ElectronParticlesProps) {
  const coreRef = useRef<InstancedMesh>(null);
  const lastFrame = useRef({ elapsed: -1, trails });
  const { gl } = useThree();
  const dummy = useMemo(() => new Object3D(), []);
  const electrons = useMemo(
    () =>
      orbits.flatMap((orbit, orbitIndex) => {
        const normal = new Vector3(...orbit.normal);
        const reference =
          Math.abs(normal.z) < 0.9
            ? new Vector3(0, 0, 1)
            : new Vector3(1, 0, 0);
        const u = new Vector3().crossVectors(normal, reference).normalize();
        const v = new Vector3().crossVectors(normal, u).normalize();
        return orbit.phases.map((phase) => ({
          orbit,
          u,
          v,
          phase: phase + shellIndex * 0.65 + orbitIndex * 0.38,
        }));
      }),
    [orbits, shellIndex],
  );

  const buffers = useMemo(() => {
    const positions = new BufferAttribute(
      new Float32Array(electrons.length * 3),
      3,
    ).setUsage(DynamicDrawUsage);
    const trailPositions = new BufferAttribute(
      new Float32Array(electrons.length * TRAIL_SEGMENTS * 6),
      3,
    ).setUsage(DynamicDrawUsage);
    const trailColors = new Float32Array(trailPositions.array.length);
    const color = new Color(ELECTRON_COLOR);
    for (let electron = 0; electron < electrons.length; electron += 1) {
      for (let segment = 0; segment < TRAIL_SEGMENTS; segment += 1) {
        for (let end = 0; end < 2; end += 1) {
          const strength = (1 - (segment + end) / TRAIL_SEGMENTS) ** 1.7 * 0.7;
          const offset =
            (electron * TRAIL_SEGMENTS * 2 + segment * 2 + end) * 3;
          trailColors.set(
            [color.r * strength, color.g * strength, color.b * strength],
            offset,
          );
        }
      }
    }
    return { positions, trailPositions, trailColors };
  }, [electrons]);
  const glowUniforms = useMemo(
    () => ({
      uColor: { value: new Color(ELECTRON_COLOR) },
      uPixelRatio: { value: gl.getPixelRatio() },
    }),
    [gl],
  );

  useFrame(() => {
    const cores = coreRef.current;
    if (!cores) return;
    glowUniforms.uPixelRatio.value = gl.getPixelRatio();
    if (
      lastFrame.current.elapsed === motion.current.elapsed &&
      lastFrame.current.trails === trails
    )
      return;
    lastFrame.current.elapsed = motion.current.elapsed;
    lastFrame.current.trails = trails;
    electrons.forEach(({ orbit, phase, u, v }, electronIndex) => {
      const angle = phase + motion.current.elapsed * orbit.angularSpeed;
      const cos = Math.cos(angle) * orbit.radius;
      const sin = Math.sin(angle) * orbit.radius;
      dummy.position.set(
        u.x * cos + v.x * sin,
        u.y * cos + v.y * sin,
        u.z * cos + v.z * sin,
      );
      dummy.scale.setScalar(0.055);
      dummy.updateMatrix();
      cores.setMatrixAt(electronIndex, dummy.matrix);
      buffers.positions.setXYZ(
        electronIndex,
        dummy.position.x,
        dummy.position.y,
        dummy.position.z,
      );
      if (!trails) return;
      const trailArc = Math.min(0.8, orbit.angularSpeed * 0.65 + 0.16);
      for (let segment = 0; segment < TRAIL_SEGMENTS; segment += 1) {
        for (let end = 0; end < 2; end += 1) {
          const trailAngle =
            angle - (trailArc * (segment + end)) / TRAIL_SEGMENTS;
          const c = Math.cos(trailAngle) * orbit.radius;
          const s = Math.sin(trailAngle) * orbit.radius;
          buffers.trailPositions.setXYZ(
            electronIndex * TRAIL_SEGMENTS * 2 + segment * 2 + end,
            u.x * c + v.x * s,
            u.y * c + v.y * s,
            u.z * c + v.z * s,
          );
        }
      }
    });
    cores.instanceMatrix.needsUpdate = true;
    buffers.positions.needsUpdate = true;
    if (trails) buffers.trailPositions.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh
        ref={coreRef}
        args={[undefined, undefined, electrons.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial color="#ffe4dd" />
      </instancedMesh>
      <points frustumCulled={false}>
        <bufferGeometry>
          <primitive attach="attributes-position" object={buffers.positions} />
        </bufferGeometry>
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          uniforms={glowUniforms}
          vertexShader={`uniform float uPixelRatio;
            void main() {
              vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
              gl_Position = projectionMatrix * viewPosition;
              gl_PointSize = clamp(280.0 / -viewPosition.z, 8.0, 28.0) * uPixelRatio;
            }`}
          fragmentShader={`uniform vec3 uColor;
            void main() {
              float radius = length(gl_PointCoord - 0.5) * 2.0;
              if (radius > 1.0) discard;
              float glow = pow(1.0 - radius, 3.0);
              gl_FragColor = vec4(uColor, glow * 0.72);
            }`}
        />
      </points>
      <lineSegments visible={trails} frustumCulled={false}>
        <bufferGeometry>
          <primitive
            attach="attributes-position"
            object={buffers.trailPositions}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[buffers.trailColors, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.8}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </lineSegments>
    </>
  );
}
