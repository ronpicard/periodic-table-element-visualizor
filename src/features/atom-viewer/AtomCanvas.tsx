import type { ReactNode, Ref } from 'react';
import { Canvas } from '@react-three/fiber';
import { Controls, type ViewHandle } from './Controls';

interface AtomCanvasProps {
  handle: Ref<ViewHandle>;
  radius: number;
  from: [number, number, number];
  playing: boolean;
  children: ReactNode;
}

/** Draws continuously only while something moves. */
export default function AtomCanvas({ handle, radius, from, playing, children }: AtomCanvasProps) {
  return (
    <Canvas
      flat
      dpr={[1, 2]}
      frameloop={playing ? 'always' : 'demand'}
      camera={{ position: from, fov: 40, near: 0.1, far: 200 }}
      gl={{ localClippingEnabled: true }}
      fallback={<p>This browser cannot show the 3D model. Everything else still works.</p>}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 8, 7]} intensity={2.2} />
      <directionalLight position={[-6, -3, -5]} intensity={0.7} color="#a9d8ff" />
      {children}
      <Controls handle={handle} radius={radius} from={from} spin={playing} />
    </Canvas>
  );
}
