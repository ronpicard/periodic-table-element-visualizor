import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, InstancedMesh, MeshBasicMaterial } from 'three';
import { Object3D, Quaternion, Vector3 } from 'three';
import type { ElectronOrbitLayout } from '@/shared/lib/atom-structure';
import {
  getAtomViewRadius,
  getElectronOrbitalLayout,
  getNucleusLayout,
} from '@/shared/lib/atom-structure';
import type { ElementDetails } from '@/shared/types/element';
import { ElectronParticles } from './ElectronParticles';
import {
  easeOutCubic,
  getMotionDelta,
  type AtomMotionRef,
} from './atom-motion';

interface AtomModelProps {
  element: ElementDetails;
  playing: boolean;
  motion: AtomMotionRef;
  trails: boolean;
  reducedMotion: boolean;
}

const PROTON_COLOR = '#4dabf7';
const NEUTRON_COLOR = '#868e96';
const SHELL_COLORS = [
  '#ffd43b',
  '#69db7c',
  '#748ffc',
  '#da77f2',
  '#ff922b',
  '#38d9a9',
  '#e599f7',
];

function InstancedNucleonLayer({
  positions,
  color,
  scale,
}: {
  positions: Array<[number, number, number]>;
  color: string;
  scale: number;
}) {
  const meshRef = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || positions.length === 0) {
      return;
    }

    const dummy = new Object3D();

    positions.forEach((position, index) => {
      dummy.position.set(...position);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
  }, [positions, scale]);

  if (positions.length === 0) {
    return null;
  }

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, positions.length]}
      frustumCulled={false}
    >
      <sphereGeometry args={[1, 14, 14]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.55}
        roughness={0.35}
        metalness={0.1}
      />
    </instancedMesh>
  );
}

function Nucleus({
  element,
  motion,
}: {
  element: ElementDetails;
  motion: AtomMotionRef;
}) {
  const nucleusRef = useRef<Group>(null);
  useFrame(() => {
    if (!nucleusRef.current) return;
    nucleusRef.current.rotation.y = motion.current.elapsed * 0.12;
    nucleusRef.current.rotation.x =
      Math.sin(motion.current.elapsed * 0.16) * 0.12;
  });
  const { protons, neutrons, particleScale } = useMemo(
    () => getNucleusLayout(element.atomicNumber, element.neutrons),
    [element.atomicNumber, element.neutrons],
  );

  return (
    <group ref={nucleusRef}>
      <InstancedNucleonLayer
        positions={neutrons}
        color={NEUTRON_COLOR}
        scale={particleScale}
      />
      <InstancedNucleonLayer
        positions={protons}
        color={PROTON_COLOR}
        scale={particleScale}
      />
    </group>
  );
}

const ORBIT_AXIS = new Vector3(0, 0, 1);

function OrbitalRing({
  orbit,
  color,
  reveal,
}: {
  orbit: ElectronOrbitLayout;
  color: string;
  reveal: { current: number };
}) {
  const materialRef = useRef<MeshBasicMaterial>(null);
  const alignment = useMemo(
    () =>
      new Quaternion().setFromUnitVectors(
        ORBIT_AXIS,
        new Vector3(...orbit.normal),
      ),
    [orbit.normal],
  );
  useFrame(() => {
    if (materialRef.current)
      materialRef.current.opacity = reveal.current * 0.24;
  });
  return (
    <group quaternion={alignment}>
      <mesh>
        <torusGeometry args={[orbit.radius, 0.011, 6, 128]} />
        <meshBasicMaterial
          ref={materialRef}
          color={color}
          transparent
          depthWrite={false}
          opacity={0}
        />
      </mesh>
    </group>
  );
}

function ElectronShell({
  shellIndex,
  electronCount,
  shellColor,
  playing,
  motion,
  trails,
  reducedMotion,
}: {
  shellIndex: number;
  electronCount: number;
  shellColor: string;
  playing: boolean;
  motion: AtomMotionRef;
  trails: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<Group>(null);
  const age = useRef(0);
  const reveal = useRef(0);
  const orbits = useMemo(
    () => getElectronOrbitalLayout(shellIndex, electronCount),
    [shellIndex, electronCount],
  );

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    // A paused or reduced-motion selection is presented immediately.
    age.current =
      playing && !reducedMotion ? age.current + getMotionDelta(delta) : 10;
    const progress = easeOutCubic((age.current - shellIndex * 0.075) / 0.7);
    reveal.current = progress;
    group.visible = progress > 0;
    group.scale.setScalar(0.72 + progress * 0.28);
  }, -1);

  return (
    <group ref={groupRef} visible={false}>
      {orbits.map((orbit, index) => (
        <OrbitalRing
          key={index}
          orbit={orbit}
          color={shellColor}
          reveal={reveal}
        />
      ))}
      <ElectronParticles
        orbits={orbits}
        shellIndex={shellIndex}
        motion={motion}
        trails={trails}
      />
    </group>
  );
}

export function AtomModel({
  element,
  playing,
  motion,
  trails,
  reducedMotion,
}: AtomModelProps) {
  return (
    <group>
      <Nucleus element={element} motion={motion} />
      {element.electronShells.map((count, shellIndex) => (
        <ElectronShell
          key={shellIndex}
          shellIndex={shellIndex}
          electronCount={count}
          shellColor={SHELL_COLORS[shellIndex % SHELL_COLORS.length]}
          playing={playing}
          motion={motion}
          trails={trails}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

export function getViewRadiusForElement(element: ElementDetails): number {
  return getAtomViewRadius(element.electronShells.length);
}
