import type { Element, NaturalIsotope } from '@/shared/types/element';

const percent = (fraction: number) => {
  const value = fraction * 100;
  if (value === 100) return '100';
  if (value < 0.01) return '<0.01';
  if (value > 99.99) return '>99.99';
  return value < 1 ? value.toFixed(2) : value.toFixed(1);
};

const share = ({ low, high }: NaturalIsotope) =>
  percent(low) === percent(high) ? `${percent(low)}%` : `${percent(low)}–${percent(high)}%`;

export function Isotopes({ element }: { element: Element }) {
  if (element.natural.length === 0) {
    return (
      <>
        <ul className="isotopes">
          {element.longLived.map(({ massNumber, halfLife }) => (
            <li key={massNumber}>
              <span>
                <sup>{massNumber}</sup>
                {element.symbol}
              </span>
              <span className="isotopes__life">half-life about {spellOut(halfLife)}</span>
            </li>
          ))}
        </ul>
        <p className="note">Every isotope is radioactive. These last longest, as far as anyone has measured.</p>
      </>
    );
  }
  const varies = element.natural.some((isotope) => share(isotope).includes('–'));
  return (
    <>
      <ul className="isotopes">
        {element.natural.map((isotope) => (
          <li key={isotope.massNumber}>
            <span>
              <sup>{isotope.massNumber}</sup>
              {element.symbol}
            </span>
            <span className="isotopes__bar">
              <i style={{ width: `${((isotope.low + isotope.high) / 2) * 100}%` }} />
            </span>
            <span>{share(isotope)}</span>
          </li>
        ))}
      </ul>
      <p className="note">
        Share of atoms in nature{varies ? '. The mix varies from place to place, so ranges are shown' : ''}.
      </p>
    </>
  );
}

const UNITS: Record<string, string> = {
  ms: 'milliseconds',
  s: 'seconds',
  min: 'minutes',
  h: 'hours',
  d: 'days',
  a: 'years',
  ka: 'thousand years',
  Ma: 'million years',
};

export function spellOut(halfLife: string): string {
  const [value, unit] = halfLife.split(' ');
  const amount = Number(value) >= 1000 ? Number(value).toLocaleString('en-US') : value;
  return `${amount} ${UNITS[unit] ?? unit}`;
}
