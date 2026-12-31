import type { Element, PropertyKey } from '@/shared/types/element';
import { ELEMENTS } from '@/shared/data/elements';

export interface PropertyDefinition {
  key: PropertyKey;
  label: string;
  short: string;
  unit: string;
  /** Orders of magnitude apart, so colour by logarithm. */
  log?: boolean;
  pattern: string;
  caveat: string;
}

export const PROPERTIES: PropertyDefinition[] = [
  {
    key: 'electronegativity',
    label: 'Electronegativity',
    short: 'Electronegativity',
    unit: '',
    pattern:
      'How strongly an atom pulls on shared electrons. It rises toward fluorine at the top right and falls toward cesium at the bottom left.',
    caveat: 'Pauling scale. Atoms with no known value are hatched.',
  },
  {
    key: 'radius',
    label: 'Covalent radius',
    short: 'Radius',
    unit: 'pm',
    pattern:
      'How much room an atom takes in a single bond. Atoms shrink across a row as the nucleus pulls harder, then jump in size when a new shell starts.',
    caveat: 'Single-bond radii, Pyykkö and Atsumi 2009. Heavy elements are calculated.',
  },
  {
    key: 'ionization',
    label: 'Ionization energy',
    short: 'Ionization',
    unit: 'eV',
    pattern:
      'The energy needed to pull off the first electron. It peaks at each noble gas and drops sharply at the alkali metal that follows.',
    caveat: 'First ionization energy, NIST Atomic Spectra Database.',
  },
  {
    key: 'density',
    label: 'Density',
    short: 'Density',
    unit: 'g/cm³',
    log: true,
    pattern:
      'Mass packed into each cubic centimeter. It peaks in the middle of the transition metals: osmium and iridium are about twice as dense as lead.',
    caveat: 'Gases at 0 °C and 1 atm. Colors use a logarithmic scale.',
  },
  {
    key: 'melting',
    label: 'Melting point',
    short: 'Melting',
    unit: 'K',
    pattern:
      'Metals near the middle of the d-block, like tungsten, bond with the most electrons and melt last. Noble gases barely stick together at all.',
    caveat: 'At 1 atm. Helium has none; carbon and arsenic turn straight to gas.',
  },
  {
    key: 'boiling',
    label: 'Boiling point',
    short: 'Boiling',
    unit: 'K',
    pattern:
      'Where a liquid turns to gas. It follows the melting pattern, with rhenium and tungsten at the top and helium at the bottom.',
    caveat: 'At 1 atm. Carbon and arsenic show where the solid turns straight to gas.',
  },
];

export function getProperty(key: PropertyKey): PropertyDefinition {
  return PROPERTIES.find((property) => property.key === key)!;
}

const ranges = new Map<PropertyKey, { min: Element; max: Element }>();

export function getRange(key: PropertyKey): { min: Element; max: Element } {
  const cached = ranges.get(key);
  if (cached) return cached;
  const known = ELEMENTS.filter((element) => element[key] !== null);
  const pick = (better: (a: number, b: number) => boolean) =>
    known.reduce((best, element) => (better(element[key]!, best[key]!) ? element : best));
  const range = { min: pick((a, b) => a < b), max: pick((a, b) => a > b) };
  ranges.set(key, range);
  return range;
}

/** Position of a value between the lowest and highest element, 0–1. */
export function normalize(definition: PropertyDefinition, value: number): number {
  const { min, max } = getRange(definition.key);
  const scale = definition.log ? Math.log10 : (x: number) => x;
  const low = scale(min[definition.key]!);
  return (scale(value) - low) / (scale(max[definition.key]!) - low);
}

/** Enough digits to read, without the full spectroscopic precision. */
export function formatValue(key: PropertyKey, value: number): string {
  if (key === 'density' && value < 0.1) return value.toFixed(5);
  if (key === 'ionization') return value.toFixed(3);
  if (key === 'electronegativity') return value.toFixed(2);
  if (key === 'density') return String(Number(value.toFixed(2)));
  if (key === 'radius') return String(value);
  return value >= 1000 ? Math.round(value).toLocaleString('en-US') : String(value);
}

/** Short form that fits inside a table tile. */
export function formatTile(key: PropertyKey, value: number): string {
  if (key === 'density') {
    return value < 0.01 ? value.toFixed(4).slice(1) : value < 10 ? value.toFixed(2) : value.toFixed(1);
  }
  if (key === 'ionization') return value.toFixed(1);
  if (key === 'electronegativity') return value.toFixed(2);
  return String(Math.round(value));
}

const RAMP: Array<[number, number, number]> = [
  [31, 45, 92],
  [36, 98, 140],
  [33, 149, 140],
  [120, 198, 110],
  [250, 226, 100],
];

/** Dark blue (low) to yellow (high); brightness rises all the way. */
export function rampColor(t: number): string {
  const x = Math.min(1, Math.max(0, t)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x));
  const mix = RAMP[i].map((c, k) => Math.round(c + (RAMP[i + 1][k] - c) * (x - i)));
  return `rgb(${mix.join(' ')})`;
}

/** Ink that stays readable on the ramp colour. */
export const rampInk = (t: number) => (t > 0.405 ? '#000000' : '#ffffff');
