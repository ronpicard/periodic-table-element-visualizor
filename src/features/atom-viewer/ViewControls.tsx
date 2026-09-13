import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls as ThreeOrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { easeOutCubic, getMotionDelta } from './atom-motion';

interface ViewControlsProps {
  viewRadius: number;
  playing: boolean;
  resetVersion: number;
  reducedMotion: boolean;
}

export function ViewControls({
  viewRadius,
  playing,
  resetVersion,
  reducedMotion,
}: ViewControlsProps) {
  const { camera, gl, size } = useThree();
  const controlsRef = useRef<ThreeOrbitControls | null>(null);
  const transition = useRef<{
    from: Vector3;
    to: Vector3;
    arc: Quaternion;
    elapsed: number;
  } | null>(null);
  const rotation = useRef(new Quaternion());
  const lastReset = useRef(resetVersion);
  const initialized = useRef(false);
  const interacting = useRef(false);
  const interactionCooldown = useRef(0);
  const rotateSpeed = useRef(0);
  const animate = useRef(playing && !reducedMotion);
  animate.current = playing && !reducedMotion;

  useEffect(() => {
    const controls = new ThreeOrbitControls(camera, gl.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.7;
    controlsRef.current = controls;
    const start = () => {
      interacting.current = true;
      transition.current = null;
      rotateSpeed.current = 0;
    };
    const end = () => {
      interacting.current = false;
      interactionCooldown.current = 1.5;
    };
    controls.addEventListener('start', start);
    controls.addEventListener('end', end);
    return () => {
      controls.removeEventListener('start', start);
      controls.removeEventListener('end', end);
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || !size.width || !size.height) return;
    const verticalHalfFov =
      camera instanceof PerspectiveCamera
        ? (camera.fov * Math.PI) / 360
        : Math.PI / 7.2;
    const horizontalHalfFov = Math.atan(
      (Math.tan(verticalHalfFov) * size.width) / size.height,
    );
    const distance =
      ((viewRadius - 2.2) * 1.25) /
      Math.sin(Math.min(verticalHalfFov, horizontalHalfFov));
    const resetRequested = lastReset.current !== resetVersion;
    lastReset.current = resetVersion;
    // Keep the user's viewing angle when changing elements; Reset returns to the starting angle.
    const direction =
      !initialized.current || resetRequested
        ? new Vector3(0.1, 0.2, 1)
        : camera.position.clone();
    const target = direction.normalize().multiplyScalar(distance);
    controls.minDistance = viewRadius * 0.45;
    controls.maxDistance = Math.max(distance, camera.position.length()) * 2.6;
    controls.target.set(0, 0, 0);
    if (initialized.current && animate.current) {
      transition.current = {
        from: camera.position.clone(),
        to: target,
        elapsed: 0,
        arc: new Quaternion().setFromUnitVectors(
          camera.position.clone().normalize(),
          target.clone().normalize(),
        ),
      };
    } else {
      camera.position.copy(target);
      camera.lookAt(0, 0, 0);
      controls.update(0);
    }
    initialized.current = true;
  }, [camera, viewRadius, resetVersion, size.width, size.height]);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const delta = getMotionDelta(rawDelta);
    controls.enableDamping = !reducedMotion;
    const currentTransition = transition.current;
    if (currentTransition) {
      currentTransition.elapsed += delta;
      const progress = animate.current
        ? Math.min(currentTransition.elapsed / 0.85, 1)
        : 1;
      const eased = easeOutCubic(progress);
      const distance =
        currentTransition.from.length() +
        (currentTransition.to.length() - currentTransition.from.length()) *
          eased;
      rotation.current.identity().slerp(currentTransition.arc, eased);
      camera.position
        .copy(currentTransition.from)
        .normalize()
        .applyQuaternion(rotation.current)
        .multiplyScalar(distance);
      camera.lookAt(0, 0, 0);
      controls.autoRotate = false;
      if (progress >= 1) transition.current = null;
      // Flush residual drag momentum so it cannot fight the camera transition.
      controls.enableDamping = false;
      controls.update(0);
      return;
    }
    interactionCooldown.current = Math.max(
      0,
      interactionCooldown.current - delta,
    );
    const canRotate =
      playing && !interacting.current && interactionCooldown.current === 0;
    rotateSpeed.current = canRotate
      ? rotateSpeed.current +
        (0.45 - rotateSpeed.current) * (1 - Math.exp(-delta * 2.5))
      : 0;
    controls.autoRotate = canRotate;
    controls.autoRotateSpeed = rotateSpeed.current;
    // Supplying delta keeps auto-rotation consistent across display refresh rates.
    controls.update(delta);
  });

  return null;
}
