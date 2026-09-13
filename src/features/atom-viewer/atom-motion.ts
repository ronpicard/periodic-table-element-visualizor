import type { MutableRefObject } from 'react';

export interface AtomMotion {
  elapsed: number;
  delta: number;
}

export type AtomMotionRef = MutableRefObject<AtomMotion>;

/** Keep returning from a background tab from advancing the model in one jump. */
export function getMotionDelta(delta: number): number {
  return Math.min(Math.max(delta, 0), 1 / 20);
}

export function easeOutCubic(progress: number): number {
  const clamped = Math.min(1, Math.max(0, progress));
  return 1 - (1 - clamped) ** 3;
}
