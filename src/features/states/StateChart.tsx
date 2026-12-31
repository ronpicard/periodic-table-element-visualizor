import { useState } from 'react';
import { ChartFrame } from '@/shared/components/ChartFrame';
import { ELEMENTS, getElement } from '@/shared/data/elements';
import { formatValue } from '@/shared/lib/properties';
import { MAX_TEMPERATURE } from '@/shared/lib/phase';
import { PHASES } from '@/features/periodic-table';

const HEIGHT = 240;
const TOP = 10;
const BOTTOM = HEIGHT - 26;
const y = (kelvin: number) => BOTTOM - (Math.min(kelvin, MAX_TEMPERATURE) / MAX_TEMPERATURE) * (BOTTOM - TOP);

interface StateChartProps {
  kelvin: number;
  selected: number;
  onSelect: (z: number) => void;
}

/** One column per element, coloured by the state it has at each height. */
export function StateChart({ kelvin, selected, onSelect }: StateChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const focus = getElement(hovered ?? selected);
  const facts = [
    focus.melting !== null && `melts at ${formatValue('melting', focus.melting)} K`,
    focus.boiling !== null &&
      `${focus.sublimes ? 'turns straight to gas' : 'boils'} at ${formatValue('boiling', focus.boiling)} K`,
  ].filter(Boolean);

  return (
    <section className="panel chart-panel" aria-labelledby="state-title">
      <header>
        <h2 id="state-title">Where each element melts and boils</h2>
        <p>
          <strong>{focus.name}</strong> {facts.length > 0 ? facts.join(', ') : 'has never been measured'}
        </p>
      </header>
      <ChartFrame
        height={HEIGHT}
        label="Chart of melting and boiling points for all elements, from absolute zero to 6,000 kelvin."
        onHover={setHovered}
        onPick={onSelect}
      >
        {({ left, right, x }) => {
          const bar = Math.max(1.5, (right - left) / 118 - 1.5);
          return (
            <>
              {ELEMENTS.map(({ z, melting, boiling, sublimes }) => {
                if (melting === null && boiling === null) return null;
                const solidTop = sublimes ? boiling! : (melting ?? 0);
                const liquidTop = sublimes ? solidTop : (boiling ?? solidTop);
                const column = (from: number, to: number, fill: string, opacity: number) => (
                  <rect x={x(z) - bar / 2} width={bar} y={y(to)} height={y(from) - y(to)} fill={fill} opacity={opacity} />
                );
                return (
                  <g key={z}>
                    {column(0, solidTop, PHASES.solid.color, 1)}
                    {column(solidTop, liquidTop, PHASES.liquid.color, 1)}
                    {boiling !== null && column(liquidTop, MAX_TEMPERATURE, PHASES.gas.color, 0.28)}
                  </g>
                );
              })}
              {[0, 2000, 4000, 6000].map((tick) => (
                <text key={tick} x={left - 8} y={y(tick) + 4} textAnchor="end">
                  {tick.toLocaleString('en-US')}
                </text>
              ))}
              <line x1={left} x2={right} y1={y(kelvin)} y2={y(kelvin)} className="chart__now" />
              <rect
                x={x(focus.z) - bar / 2 - 2}
                width={bar + 4}
                y={TOP}
                height={BOTTOM - TOP}
                className="chart__outline"
              />
            </>
          );
        }}
      </ChartFrame>
      <p className="note">
        Pure elements at 1 atm. The white line is your temperature. Columns with no orange have no known
        boiling point.
      </p>
    </section>
  );
}
