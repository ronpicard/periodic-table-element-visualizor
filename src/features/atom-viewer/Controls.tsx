import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Spherical, Vector3, type PerspectiveCamera } from 'three';

export interface ViewHandle {
  rotate: (across: number, down: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
}

interface ControlsProps {
  handle: Ref<ViewHandle>;
  /** Radius of the sphere that must stay in view. */
  radius: number;
  from: [number, number, number];
  spin: boolean;
}

/** Drag, pinch and button controls that never trap page scrolling. */
export function Controls({ handle, radius, from, spin }: ControlsProps) {
  const { camera, gl, size, invalidate } = useThree();
  const controls = useRef<OrbitControls | null>(null);
  const home = useRef(new Vector3());
  const [fx, fy, fz] = from;

  useEffect(() => {
    const canvas = gl.domElement;
    // A plain wheel scrolls the page; Ctrl or ⌘ plus wheel zooms the atom.
    const passWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) event.stopImmediatePropagation();
    };
    canvas.addEventListener('wheel', passWheel, { capture: true });
    const orbit = new OrbitControls(camera, canvas);
    orbit.enablePan = false;
    orbit.enableDamping = true;
    orbit.rotateSpeed = 0.7;
    // Sideways drags turn the atom; vertical swipes still scroll on phones.
    canvas.style.touchAction = 'pan-y';
    const redraw = () => invalidate();
    orbit.addEventListener('change', redraw);
    controls.current = orbit;
    return () => {
      canvas.removeEventListener('wheel', passWheel, { capture: true });
      orbit.removeEventListener('change', redraw);
      orbit.dispose();
      controls.current = null;
    };
  }, [camera, gl, invalidate]);

  useEffect(() => {
    const orbit = controls.current;
    if (!orbit || !size.width || !size.height) return;
    const half = ((camera as PerspectiveCamera).fov * Math.PI) / 360;
    const across = Math.atan((Math.tan(half) * size.width) / size.height);
    const distance = (radius * 1.08) / Math.sin(Math.min(half, across));
    home.current.set(fx, fy, fz).normalize().multiplyScalar(distance);
    orbit.minDistance = distance * 0.35;
    orbit.maxDistance = distance * 2.2;
    camera.position.copy(home.current);
    orbit.update();
    invalidate();
  }, [camera, invalidate, radius, fx, fy, fz, size.width, size.height]);

  useImperativeHandle(handle, () => {
    const move = (change: (spherical: Spherical) => void) => {
      const spherical = new Spherical().setFromVector3(camera.position);
      change(spherical);
      spherical.makeSafe();
      camera.position.setFromSpherical(spherical);
      controls.current?.update();
      invalidate();
    };
    return {
      rotate: (across, down) =>
        move((s) => {
          s.theta += across;
          s.phi += down;
        }),
      zoom: (factor) =>
        move((s) => {
          s.radius *= factor;
        }),
      reset: () => {
        camera.position.copy(home.current);
        controls.current?.update();
        invalidate();
      },
    };
  }, [camera, invalidate]);

  useFrame((_, delta) => {
    const orbit = controls.current;
    if (!orbit) return;
    orbit.autoRotate = spin;
    orbit.autoRotateSpeed = 0.8;
    orbit.update(Math.min(delta, 0.05));
  });

  return null;
}
