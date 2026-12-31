import type { Element, ElementCategory, ElementRecord } from '@/shared/types/element';
import records from './elements.generated.json';

type Seed = [name: string, category: ElementCategory, alias?: string];

const SEEDS: Seed[] = [
  ['Hydrogen', 'nonmetal'],
  ['Helium', 'noble-gas'],
  ['Lithium', 'alkali-metal'],
  ['Beryllium', 'alkaline-earth'],
  ['Boron', 'metalloid'],
  ['Carbon', 'nonmetal'],
  ['Nitrogen', 'nonmetal'],
  ['Oxygen', 'nonmetal'],
  ['Fluorine', 'halogen'],
  ['Neon', 'noble-gas'],
  ['Sodium', 'alkali-metal'],
  ['Magnesium', 'alkaline-earth'],
  ['Aluminum', 'post-transition', 'Aluminium'],
  ['Silicon', 'metalloid'],
  ['Phosphorus', 'nonmetal'],
  ['Sulfur', 'nonmetal', 'Sulphur'],
  ['Chlorine', 'halogen'],
  ['Argon', 'noble-gas'],
  ['Potassium', 'alkali-metal'],
  ['Calcium', 'alkaline-earth'],
  ['Scandium', 'transition-metal'],
  ['Titanium', 'transition-metal'],
  ['Vanadium', 'transition-metal'],
  ['Chromium', 'transition-metal'],
  ['Manganese', 'transition-metal'],
  ['Iron', 'transition-metal'],
  ['Cobalt', 'transition-metal'],
  ['Nickel', 'transition-metal'],
  ['Copper', 'transition-metal'],
  ['Zinc', 'transition-metal'],
  ['Gallium', 'post-transition'],
  ['Germanium', 'metalloid'],
  ['Arsenic', 'metalloid'],
  ['Selenium', 'nonmetal'],
  ['Bromine', 'halogen'],
  ['Krypton', 'noble-gas'],
  ['Rubidium', 'alkali-metal'],
  ['Strontium', 'alkaline-earth'],
  ['Yttrium', 'transition-metal'],
  ['Zirconium', 'transition-metal'],
  ['Niobium', 'transition-metal'],
  ['Molybdenum', 'transition-metal'],
  ['Technetium', 'transition-metal'],
  ['Ruthenium', 'transition-metal'],
  ['Rhodium', 'transition-metal'],
  ['Palladium', 'transition-metal'],
  ['Silver', 'transition-metal'],
  ['Cadmium', 'transition-metal'],
  ['Indium', 'post-transition'],
  ['Tin', 'post-transition'],
  ['Antimony', 'metalloid'],
  ['Tellurium', 'metalloid'],
  ['Iodine', 'halogen'],
  ['Xenon', 'noble-gas'],
  ['Cesium', 'alkali-metal', 'Caesium'],
  ['Barium', 'alkaline-earth'],
  ['Lanthanum', 'lanthanide'],
  ['Cerium', 'lanthanide'],
  ['Praseodymium', 'lanthanide'],
  ['Neodymium', 'lanthanide'],
  ['Promethium', 'lanthanide'],
  ['Samarium', 'lanthanide'],
  ['Europium', 'lanthanide'],
  ['Gadolinium', 'lanthanide'],
  ['Terbium', 'lanthanide'],
  ['Dysprosium', 'lanthanide'],
  ['Holmium', 'lanthanide'],
  ['Erbium', 'lanthanide'],
  ['Thulium', 'lanthanide'],
  ['Ytterbium', 'lanthanide'],
  ['Lutetium', 'lanthanide'],
  ['Hafnium', 'transition-metal'],
  ['Tantalum', 'transition-metal'],
  ['Tungsten', 'transition-metal'],
  ['Rhenium', 'transition-metal'],
  ['Osmium', 'transition-metal'],
  ['Iridium', 'transition-metal'],
  ['Platinum', 'transition-metal'],
  ['Gold', 'transition-metal'],
  ['Mercury', 'transition-metal'],
  ['Thallium', 'post-transition'],
  ['Lead', 'post-transition'],
  ['Bismuth', 'post-transition'],
  ['Polonium', 'metalloid'],
  ['Astatine', 'halogen'],
  ['Radon', 'noble-gas'],
  ['Francium', 'alkali-metal'],
  ['Radium', 'alkaline-earth'],
  ['Actinium', 'actinide'],
  ['Thorium', 'actinide'],
  ['Protactinium', 'actinide'],
  ['Uranium', 'actinide'],
  ['Neptunium', 'actinide'],
  ['Plutonium', 'actinide'],
  ['Americium', 'actinide'],
  ['Curium', 'actinide'],
  ['Berkelium', 'actinide'],
  ['Californium', 'actinide'],
  ['Einsteinium', 'actinide'],
  ['Fermium', 'actinide'],
  ['Mendelevium', 'actinide'],
  ['Nobelium', 'actinide'],
  ['Lawrencium', 'actinide'],
  ['Rutherfordium', 'transition-metal'],
  ['Dubnium', 'transition-metal'],
  ['Seaborgium', 'transition-metal'],
  ['Bohrium', 'transition-metal'],
  ['Hassium', 'transition-metal'],
  ['Meitnerium', 'unknown'],
  ['Darmstadtium', 'unknown'],
  ['Roentgenium', 'unknown'],
  ['Copernicium', 'unknown'],
  ['Nihonium', 'unknown'],
  ['Flerovium', 'unknown'],
  ['Moscovium', 'unknown'],
  ['Livermorium', 'unknown'],
  ['Tennessine', 'unknown'],
  ['Oganesson', 'unknown'],
];

const NOBLE_GASES = [0, 2, 10, 18, 36, 54, 86, 118];

export function getPeriod(z: number): number {
  return NOBLE_GASES.findIndex((end) => z <= end);
}

/** Group 1–18. Ce–Lu and Th–Lr sit in the f-block rows and have none. */
export function getGroup(z: number): number | null {
  const period = getPeriod(z);
  const position = z - NOBLE_GASES[period - 1];
  const fromEnd = NOBLE_GASES[period] - z;
  if (position <= 2 && period > 1) return position;
  if (period === 1) return z === 1 ? 1 : 18;
  if (period <= 3 || fromEnd < 15) return 18 - fromEnd;
  if (period <= 5) return position;
  return position === 3 ? 3 : null;
}

export const ELEMENTS: Element[] = (records as ElementRecord[]).map((record, index) => {
  const [name, category, alias] = SEEDS[index];
  return {
    ...record,
    name,
    category,
    alias,
    period: getPeriod(record.z),
    group: getGroup(record.z),
  };
});

const BY_SYMBOL = new Map(ELEMENTS.map((element) => [element.symbol, element]));

export function getElement(z: number): Element {
  const element = ELEMENTS[z - 1];
  if (!element) throw new RangeError(`No element with atomic number ${z}`);
  return element;
}

export function findBySymbol(symbol: string): Element | undefined {
  return BY_SYMBOL.get(symbol);
}

/** Best match for a search: exact symbol, number or name, then prefixes. */
export function searchElements(query: string): Element[] {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  const score = (element: Element): number => {
    const names = [element.name, element.alias ?? ''].map((n) => n.toLowerCase());
    if (String(element.z) === text || element.symbol.toLowerCase() === text) return 0;
    if (names.includes(text)) return 1;
    if (names.some((n) => n.startsWith(text))) return 2;
    if (element.symbol.toLowerCase().startsWith(text)) return 3;
    if (text.length > 2 && names.some((n) => n.includes(text))) return 4;
    return Infinity;
  };
  return ELEMENTS.map((element) => ({ element, rank: score(element) }))
    .filter(({ rank }) => rank < Infinity)
    .sort((a, b) => a.rank - b.rank || a.element.z - b.element.z)
    .map(({ element }) => element);
}

/** The isotope drawn in the atom model: most common, or longest-lived. */
export function getModelMassNumber(element: Element): number {
  if (element.natural.length > 0) {
    return element.natural.reduce((best, iso) =>
      iso.low + iso.high > best.low + best.high ? iso : best,
    ).massNumber;
  }
  return element.longLived[0].massNumber;
}

/** "55.845", or "[97]" for the longest-lived isotope of a radioactive element. */
export function formatWeight(element: Element): string {
  return element.weight === null
    ? `[${element.longLived[0].massNumber}]`
    : String(element.weight);
}

export function isEstimated(element: Element, key: string): boolean {
  return element.estimated.includes(key);
}
