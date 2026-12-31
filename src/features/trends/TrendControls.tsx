import type { PropertyKey } from '@/shared/types/element';
import { formatValue, getProperty, getRange, PROPERTIES, rampColor } from '@/shared/lib/properties';

interface TrendControlsProps {
  property: PropertyKey;
  onChange: (property: PropertyKey) => void;
  onSelect: (z: number) => void;
}

const gradient = `linear-gradient(90deg, ${[0, 0.25, 0.5, 0.75, 1].map(rampColor).join(', ')})`;

export function TrendControls({ property, onChange, onSelect }: TrendControlsProps) {
  const definition = getProperty(property);
  const { min, max } = getRange(property);
  return (
    <div className="controls">
      <div className="chips" role="group" aria-label="Color the table by">
        {PROPERTIES.map(({ key, short }) => (
          <button key={key} type="button" aria-pressed={key === property} onClick={() => onChange(key)}>
            {short}
          </button>
        ))}
      </div>
      <p className="controls__text">{definition.pattern}</p>
      <div className="scale">
        <button type="button" onClick={() => onSelect(min.z)}>
          <strong>{min.symbol}</strong> {formatValue(property, min[property]!)}
        </button>
        <span style={{ background: gradient }} />
        <button type="button" onClick={() => onSelect(max.z)}>
          <strong>{max.symbol}</strong> {formatValue(property, max[property]!)} {definition.unit}
        </button>
      </div>
    </div>
  );
}
