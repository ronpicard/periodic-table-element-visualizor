import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Points } from 'three';
import type { AtomMotionRef } from './atom-motion';

export function Starfield({ motion }: { motion: AtomMotionRef }) {
  const pointsRef = useRef<Points>(null);
  const positions = useMemo(() => {
    const coords = new Float32Array(350 * 3);
    for (let i = 0; i < 350; i += 1) {
      const radius = 30 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      coords[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      coords[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      coords[i * 3 + 2] = radius * Math.cos(phi);
    }
    return coords;
  }, []);
  useFrame(() => {
    if (pointsRef.current)
      pointsRef.current.rotation.y = motion.current.elapsed * 0.008;
  });
  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#86a4a6"
        size={0.05}
        sizeAttenuation
        transparent
        opacity={0.35}
        depthWrite={false}
      />
    </points>
  );
}
