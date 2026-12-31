import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Object3D, type Group, type InstancedMesh } from 'three';
import {
  SUBSHELL_COLORS,
  SUBSHELL_LETTERS,
  type Subshell,
} from '@/shared/lib/electron-configuration';
import type { Vec3 } from '@/shared/lib/orbitals';
import { packNucleus, shellRadius, shellSpeed, shellTilt } from './atom-geometry';

export const PROTON_COLOR = '#ff7a66';
export const NEUTRON_COLOR = '#93a7b3';

function Spheres({
  spots,
  size,
  color,
  glow = 0.15,
}: {
  spots: Vec3[];
  size: number;
  color: string;
  glow?: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const invalidate = useThree((three) => three.invalidate);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    spots.forEach((spot, i) => {
      dummy.position.set(...spot);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [spots, size, invalidate]);
  if (spots.length === 0) return null;
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, spots.length]} frustumCulled={false}>
      <sphereGeometry args={[1, 18, 14]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.5} />
    </instancedMesh>
  );
}

function Shell({
  index,
  subshells,
  total,
  playing,
  outermost,
}: {
  index: number;
  subshells: Subshell[];
  total: number;
  playing: boolean;
  outermost: boolean;
}) {
  const spinner = useRef<Group>(null);
  const radius = shellRadius(index);
  const groups = useMemo(() => {
    let slot = 0;
    return subshells.map(({ l, electrons }) => ({
      l,
      spots: Array.from({ length: electrons }, (): Vec3 => {
        const angle = (slot++ / total) * Math.PI * 2;
        return [radius * Math.cos(angle), 0, radius * Math.sin(angle)];
      }),
    }));
  }, [subshells, total, radius]);

  useFrame((_, delta) => {
    if (playing && spinner.current) {
      spinner.current.rotation.y -= Math.min(delta, 0.05) * shellSpeed(index);
    }
  });

  return (
    <group rotation={shellTilt(index)}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, outermost ? 0.022 : 0.015, 6, 160]} />
        <meshBasicMaterial color={outermost ? '#dfe9ea' : '#7d9199'} transparent opacity={outermost ? 0.8 : 0.6} />
      </mesh>
      <group ref={spinner} rotation={[0, index * 1.3, 0]}>
        {groups.map(({ l, spots }) => (
          <Spheres
            key={`${l}-${spots.length}`}
            spots={spots}
            size={0.15}
            color={SUBSHELL_COLORS[SUBSHELL_LETTERS[l]]}
            glow={0.35}
          />
        ))}
      </group>
    </group>
  );
}

interface ShellModelProps {
  protons: number;
  neutrons: number;
  subshells: Subshell[];
  playing: boolean;
}

/** Nucleus with every electron on its main shell, coloured by subshell. */
export function ShellModel({ protons, neutrons, subshells, playing }: ShellModelProps) {
  const nucleus = useMemo(() => packNucleus(protons, neutrons), [protons, neutrons]);
  const shells = useMemo(() => {
    const count = Math.max(...subshells.map(({ n }) => n));
    return Array.from({ length: count }, (_, i) =>
      subshells.filter(({ n }) => n === i + 1).sort((a, b) => a.l - b.l),
    );
  }, [subshells]);

  return (
    <>
      <Spheres key={`p${protons}`} spots={nucleus.protons} size={nucleus.size} color={PROTON_COLOR} />
      <Spheres key={`n${neutrons}`} spots={nucleus.neutrons} size={nucleus.size} color={NEUTRON_COLOR} />
      {shells.map((shell, i) => (
        <Shell
          key={i}
          index={i}
          subshells={shell}
          total={shell.reduce((sum, { electrons }) => sum + electrons, 0)}
          playing={playing}
          outermost={i === shells.length - 1}
        />
      ))}
    </>
  );
}
