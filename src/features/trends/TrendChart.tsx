import { useState } from 'react';
import type { PropertyKey } from '@/shared/types/element';
import { ChartFrame } from '@/shared/components/ChartFrame';
import { ELEMENTS, getElement, isEstimated } from '@/shared/data/elements';
import { formatValue, getProperty, getRange, normalize, rampColor } from '@/shared/lib/properties';

const HEIGHT = 220;
const TOP = 14;
const BOTTOM = HEIGHT - 30;

interface TrendChartProps {
  property: PropertyKey;
  selected: number;
  onSelect: (z: number) => void;
}

/** Tidy axis values between the lowest and highest element. */
function getTicks(property: PropertyKey): number[] {
  const ticks: Record<PropertyKey, number[]> = {
    electronegativity: [1, 2, 3, 4],
    radius: [50, 100, 150, 200],
    ionization: [5, 10, 15, 20],
    density: [0.0001, 0.01, 1, 20],
    melting: [0, 1000, 2000, 3000],
    boiling: [0, 2000, 4000, 6000],
  };
  const { max } = getRange(property);
  return ticks[property].filter((tick) => tick <= max[property]! * 1.03);
}

export function TrendChart({ property, selected, onSelect }: TrendChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const definition = getProperty(property);
  const y = (value: number) => BOTTOM - normalize(definition, value) * (BOTTOM - TOP);
  const focus = getElement(hovered ?? selected);
  const value = focus[property];

  return (
    <section className="panel chart-panel" aria-labelledby="trend-title">
      <header>
        <h2 id="trend-title">{definition.label} by atomic number</h2>
        <p aria-live="off">
          <strong>{focus.name}</strong>{' '}
          {value === null
            ? 'no value'
            : `${formatValue(property, value)} ${definition.unit}${isEstimated(focus, property) ? ' (estimated)' : ''}`}
        </p>
      </header>
      <ChartFrame
        height={HEIGHT}
        label={`Line chart of ${definition.label.toLowerCase()} for all elements. ${definition.pattern}`}
        onHover={setHovered}
        onPick={onSelect}
      >
        {({ left, right, x }) => {
          let pen = 'M';
          const line = ELEMENTS.map((element) => {
            const v = element[property];
            if (v === null) {
              pen = 'M';
              return '';
            }
            const step = `${pen}${x(element.z).toFixed(1)} ${y(v).toFixed(1)}`;
            pen = 'L';
            return step;
          }).join('');
          return (
            <>
              {getTicks(property).map((tick) => (
                <g key={tick}>
                  <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} className="chart__grid" />
                  <text x={left - 8} y={y(tick) + 4} textAnchor="end">
                    {tick.toLocaleString('en-US', { maximumFractionDigits: 4 })}
                  </text>
                </g>
              ))}
              <path d={line} className="chart__line" />
              {ELEMENTS.map((element) => {
                const v = element[property];
                if (v === null) return null;
                const color = rampColor(Math.max(0.3, normalize(definition, v)));
                const hollow = isEstimated(element, property);
                return (
                  <circle
                    key={element.z}
                    cx={x(element.z)}
                    cy={y(v)}
                    r={3}
                    fill={hollow ? 'var(--panel)' : color}
                    stroke={color}
                    strokeWidth={hollow ? 1.5 : 0}
                  />
                );
              })}
              {value !== null && (
                <g className="chart__focus">
                  <line x1={x(focus.z)} x2={x(focus.z)} y1={0} y2={BOTTOM + 8} />
                  <circle cx={x(focus.z)} cy={y(value)} r={6} />
                </g>
              )}
            </>
          );
        }}
      </ChartFrame>
      <p className="note">{definition.caveat} Hollow dots are estimates.</p>
    </section>
  );
}
