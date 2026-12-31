import type { Element, PropertyKey } from '@/shared/types/element';
import { isEstimated } from '@/shared/data/elements';
import { PHASES } from '@/features/periodic-table';
import { phaseAt, ROOM_TEMPERATURE, toCelsius } from '@/shared/lib/phase';
import { formatValue, normalize, PROPERTIES, rampColor } from '@/shared/lib/properties';

interface PropertyListProps {
  element: Element;
  kelvin: number;
  onShowTrend: (property: PropertyKey) => void;
}

const celsius = (kelvin: number) => {
  const value = Math.round(toCelsius(kelvin));
  return `${value.toLocaleString('en-US').replace('-', '−')} °C`;
};

export function PropertyList({ element, kelvin, onShowTrend }: PropertyListProps) {
  const room = phaseAt(element, ROOM_TEMPERATURE);
  const now = phaseAt(element, kelvin);
  const describe = ({ phase, predicted }: typeof room) =>
    `${PHASES[phase].label}${predicted ? ' (predicted)' : ''}`;

  return (
    <div className="numbers">
      <dl className="numbers__states">
        <div>
          <dt>At room temperature</dt>
          <dd>{describe(room)}</dd>
        </div>
        {Math.abs(kelvin - ROOM_TEMPERATURE) > 2 && (
          <div>
            <dt>At {kelvin.toLocaleString('en-US')} K</dt>
            <dd>{describe(now)}</dd>
          </div>
        )}
      </dl>
      <ul>
        {PROPERTIES.map((definition) => {
          const { key, label, unit } = definition;
          const value = element[key];
          const name = key === 'boiling' && element.sublimes ? 'Turns straight to gas' : label;
          const position = value === null ? 0 : normalize(definition, value);
          return (
            <li key={key}>
              <button type="button" onClick={() => onShowTrend(key)} aria-label={`${name}: compare all elements`}>
                <span className="numbers__name">
                  {name}
                  {value !== null && isEstimated(element, key) && <span className="tag">Estimated</span>}
                </span>
                <span className="numbers__value">
                  {value === null ? (
                    <em>{key === 'melting' && element.boiling ? 'none at 1 atm' : 'not known'}</em>
                  ) : (
                    <>
                      <strong>{formatValue(key, value)}</strong> {unit}
                      {(key === 'melting' || key === 'boiling') && <small>{celsius(value)}</small>}
                    </>
                  )}
                </span>
                <span className="numbers__bar">
                  {value !== null && (
                    <i style={{ left: `${position * 100}%`, background: rampColor(Math.max(0.25, position)) }} />
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="note">
        Each marker shows where {element.name.toLowerCase()} sits between the lowest and highest element. Select
        a row to color the whole table by it.
      </p>
    </div>
  );
}
