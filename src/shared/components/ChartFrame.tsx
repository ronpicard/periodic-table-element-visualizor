import type { PointerEvent, ReactNode } from 'react';
import { useWidth } from '@/shared/hooks/use-width';

export const PERIOD_STARTS = [1, 3, 11, 19, 37, 55, 87, 119];

export interface ChartScale {
  width: number;
  left: number;
  right: number;
  /** Horizontal centre for an atomic number. */
  x: (z: number) => number;
}

interface ChartFrameProps {
  height: number;
  label: string;
  onHover: (z: number | null) => void;
  onPick: (z: number) => void;
  children: (scale: ChartScale) => ReactNode;
}

/** Shared frame for charts that run across all 118 elements. */
export function ChartFrame({ height, label, onHover, onPick, children }: ChartFrameProps) {
  const [ref, width] = useWidth<HTMLDivElement>(700);
  const left = 44;
  const right = width - 8;
  const slot = (right - left) / 118;
  const x = (z: number) => left + (z - 0.5) * slot;

  const nearest = (event: PointerEvent<SVGSVGElement>) => {
    const { left: edge } = event.currentTarget.getBoundingClientRect();
    return Math.min(118, Math.max(1, Math.ceil((event.clientX - edge - left) / slot)));
  };

  return (
    <div ref={ref} className="chart">
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={label}
        onPointerMove={(event) => onHover(nearest(event))}
        onPointerLeave={() => onHover(null)}
        onPointerUp={(event) => onPick(nearest(event))}
      >
        {PERIOD_STARTS.slice(0, -1).map((start, i) => {
          const from = left + (start - 1) * slot;
          const wide = (PERIOD_STARTS[i + 1] - start) * slot;
          return (
            <g key={start}>
              {i % 2 === 1 && <rect x={from} y={0} width={wide} height={height - 22} className="chart__band" />}
              {wide > 14 && (
                <text x={from + wide / 2} y={height - 6} textAnchor="middle">
                  {wide > 70 ? `Period ${i + 1}` : i + 1}
                </text>
              )}
            </g>
          );
        })}
        {children({ width, left, right, x })}
      </svg>
    </div>
  );
}
