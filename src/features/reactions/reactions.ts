export type Matter = 's' | 'l' | 'g' | 'aq';

export interface AtomSpot {
  symbol: string;
  x: number;
  y: number;
}

export interface Species {
  formula: string;
  name: string;
  matter: Matter;
  /** Standard enthalpy of formation at 25 °C, kJ/mol. */
  enthalpy: number;
  /** Flat drawing of one formula unit, in atom widths. */
  atoms: AtomSpot[];
}

const row = (...symbols: string[]): AtomSpot[] =>
  symbols.map((symbol, i) => ({ symbol, x: i - (symbols.length - 1) / 2, y: 0 }));
const at = (symbol: string, x: number, y: number): AtomSpot => ({ symbol, x, y });
const water = [at('H', -0.75, 0.55), at('O', 0, 0), at('H', 0.75, 0.55)];
const nitrate = (x: number) => [
  at('N', x, 0),
  at('O', x, -1),
  at('O', x + 0.87, 0.5),
  at('O', x - 0.87, 0.5),
];

/**
 * Enthalpies: CODATA Key Values (1989), except NaCl and NO (NIST-JANAF) and
 * Fe2O3 (CRC Handbook). Dissolved salts are the sum of their ions.
 */
export const SPECIES = {
  H2: { formula: 'H2', name: 'hydrogen', matter: 'g', enthalpy: 0, atoms: row('H', 'H') },
  O2: { formula: 'O2', name: 'oxygen', matter: 'g', enthalpy: 0, atoms: row('O', 'O') },
  N2: { formula: 'N2', name: 'nitrogen', matter: 'g', enthalpy: 0, atoms: row('N', 'N') },
  Cl2: { formula: 'Cl2', name: 'chlorine', matter: 'g', enthalpy: 0, atoms: row('Cl', 'Cl') },
  Na: { formula: 'Na', name: 'sodium', matter: 's', enthalpy: 0, atoms: row('Na') },
  K: { formula: 'K', name: 'potassium', matter: 's', enthalpy: 0, atoms: row('K') },
  Mg: { formula: 'Mg', name: 'magnesium', matter: 's', enthalpy: 0, atoms: row('Mg') },
  Al: { formula: 'Al', name: 'aluminum', matter: 's', enthalpy: 0, atoms: row('Al') },
  Fe: { formula: 'Fe', name: 'iron', matter: 's', enthalpy: 0, atoms: row('Fe') },
  Cu: { formula: 'Cu', name: 'copper', matter: 's', enthalpy: 0, atoms: row('Cu') },
  Ag: { formula: 'Ag', name: 'silver', matter: 's', enthalpy: 0, atoms: row('Ag') },
  Zn: { formula: 'Zn', name: 'zinc', matter: 's', enthalpy: 0, atoms: row('Zn') },
  C: { formula: 'C', name: 'carbon', matter: 's', enthalpy: 0, atoms: row('C') },
  S: { formula: 'S', name: 'sulfur', matter: 's', enthalpy: 0, atoms: row('S') },
  H2O: { formula: 'H2O', name: 'water', matter: 'l', enthalpy: -285.83, atoms: water },
  NaCl: { formula: 'NaCl', name: 'table salt', matter: 's', enthalpy: -411.12, atoms: row('Na', 'Cl') },
  MgO: { formula: 'MgO', name: 'magnesium oxide', matter: 's', enthalpy: -601.6, atoms: row('Mg', 'O') },
  CO2: { formula: 'CO2', name: 'carbon dioxide', matter: 'g', enthalpy: -393.51, atoms: row('O', 'C', 'O') },
  SO2: {
    formula: 'SO2',
    name: 'sulfur dioxide',
    matter: 'g',
    enthalpy: -296.81,
    atoms: [at('O', -0.85, 0.5), at('S', 0, 0), at('O', 0.85, 0.5)],
  },
  NO: { formula: 'NO', name: 'nitric oxide', matter: 'g', enthalpy: 90.29, atoms: row('N', 'O') },
  HCl: { formula: 'HCl', name: 'hydrogen chloride', matter: 'g', enthalpy: -92.31, atoms: row('H', 'Cl') },
  NH3: {
    formula: 'NH3',
    name: 'ammonia',
    matter: 'g',
    enthalpy: -45.94,
    atoms: [at('N', 0, -0.2), at('H', -0.9, 0.4), at('H', 0, 0.85), at('H', 0.9, 0.4)],
  },
  Fe2O3: {
    formula: 'Fe2O3',
    name: 'iron oxide',
    matter: 's',
    enthalpy: -824.2,
    atoms: [at('O', -1.6, 0.45), at('Fe', -0.8, -0.2), at('O', 0, 0.45), at('Fe', 0.8, -0.2), at('O', 1.6, 0.45)],
  },
  Al2O3: {
    formula: 'Al2O3',
    name: 'aluminum oxide',
    matter: 's',
    enthalpy: -1675.7,
    atoms: [at('O', -1.6, 0.45), at('Al', -0.8, -0.2), at('O', 0, 0.45), at('Al', 0.8, -0.2), at('O', 1.6, 0.45)],
  },
  HClAq: { formula: 'HCl', name: 'hydrochloric acid', matter: 'aq', enthalpy: -167.08, atoms: row('H', 'Cl') },
  ZnCl2: {
    formula: 'ZnCl2',
    name: 'zinc chloride',
    matter: 'aq',
    enthalpy: -153.39 + 2 * -167.08,
    atoms: row('Cl', 'Zn', 'Cl'),
  },
  KOH: {
    formula: 'KOH',
    name: 'potassium hydroxide',
    matter: 'aq',
    enthalpy: -252.14 - 230.015,
    atoms: row('K', 'O', 'H'),
  },
  AgNO3: {
    formula: 'AgNO3',
    name: 'silver nitrate',
    matter: 'aq',
    enthalpy: 105.79 - 206.85,
    atoms: [at('Ag', -1.5, 0), ...nitrate(0.4)],
  },
  CuNO32: {
    formula: 'Cu(NO3)2',
    name: 'copper nitrate',
    matter: 'aq',
    enthalpy: 64.9 + 2 * -206.85,
    atoms: [...nitrate(-1.9), at('Cu', 0, 0), ...nitrate(1.9)],
  },
} satisfies Record<string, Species>;

export type SpeciesId = keyof typeof SPECIES;
export type Term = [count: number, species: SpeciesId];

export interface Reaction {
  id: string;
  title: string;
  kind: string;
  reactants: Term[];
  products: Term[];
  /** What it takes to make it go. */
  conditions: string;
  see: string;
  why: string;
  reversible?: boolean;
}

export const REACTIONS: Reaction[] = [
  {
    id: 'salt',
    title: 'Making table salt',
    kind: 'Synthesis',
    reactants: [[2, 'Na'], [1, 'Cl2']],
    products: [[2, 'NaCl']],
    conditions: 'Hot sodium in chlorine gas',
    see: 'A soft metal burns in a poisonous green gas with a bright yellow flame, leaving white salt.',
    why: 'Sodium has one loosely held outer electron and chlorine is one short of a full shell. Each sodium hands its electron over, and the opposite charges lock into a crystal.',
  },
  {
    id: 'water',
    title: 'Burning hydrogen',
    kind: 'Combustion',
    reactants: [[2, 'H2'], [1, 'O2']],
    products: [[2, 'H2O']],
    conditions: 'A spark',
    see: 'A pop or a pale blue flame, and droplets of water.',
    why: 'The new O–H bonds are stronger than the H–H and O=O bonds they replace, so the extra energy escapes as heat. Rockets run on this reaction.',
  },
  {
    id: 'electrolysis',
    title: 'Splitting water',
    kind: 'Electrolysis',
    reactants: [[2, 'H2O']],
    products: [[2, 'H2'], [1, 'O2']],
    conditions: 'Electric current, with a little salt or acid to carry it',
    see: 'Bubbles at both electrodes: twice as much hydrogen as oxygen.',
    why: 'This is burning hydrogen in reverse. The current has to put back all the energy the flame released.',
  },
  {
    id: 'magnesium',
    title: 'Burning magnesium',
    kind: 'Combustion',
    reactants: [[2, 'Mg'], [1, 'O2']],
    products: [[2, 'MgO']],
    conditions: 'A flame to start it',
    see: 'A white light too bright to look at safely, then white ash.',
    why: 'Each magnesium gives two electrons to an oxygen. The doubly charged ions pull together strongly, which releases a lot of energy.',
  },
  {
    id: 'potassium',
    title: 'Potassium in water',
    kind: 'Displacement',
    reactants: [[2, 'K'], [2, 'H2O']],
    products: [[2, 'KOH'], [1, 'H2']],
    conditions: 'None: it starts on contact',
    see: 'The metal skates across the water with a lilac flame as the hydrogen catches fire.',
    why: 'Potassium’s outer electron sits far from the nucleus and leaves easily. Water takes it, freeing hydrogen gas. Lithium does the same more calmly; cesium explodes.',
  },
  {
    id: 'rust',
    title: 'Iron and oxygen',
    kind: 'Oxidation',
    reactants: [[4, 'Fe'], [3, 'O2']],
    products: [[2, 'Fe2O3']],
    conditions: 'Slow in damp air; fast as hot iron wool',
    see: 'Orange-brown rust over weeks, or sparks if fine iron wool is lit.',
    why: 'Iron gives up three electrons to become Fe³⁺. Real rust also holds water, which this simple equation leaves out.',
  },
  {
    id: 'thermite',
    title: 'Thermite',
    kind: 'Displacement',
    reactants: [[2, 'Al'], [1, 'Fe2O3']],
    products: [[1, 'Al2O3'], [2, 'Fe']],
    conditions: 'Very high heat to start',
    see: 'A blinding shower of sparks and white-hot molten iron. Rail crews have used it to weld track.',
    why: 'Aluminum holds oxygen more tightly than iron does, so it takes the oxygen away. The heat is enough to melt the iron; the energy shown is for products cooled to 25 °C.',
  },
  {
    id: 'acid',
    title: 'Zinc in acid',
    kind: 'Displacement',
    reactants: [[1, 'Zn'], [2, 'HClAq']],
    products: [[1, 'ZnCl2'], [1, 'H2']],
    conditions: 'None: it starts on contact',
    see: 'The zinc fizzes and slowly disappears.',
    why: 'Zinc gives two electrons to two hydrogen ions, which pair up as gas. Copper holds its electrons more tightly and would just sit there.',
  },
  {
    id: 'silver',
    title: 'Growing silver crystals',
    kind: 'Displacement',
    reactants: [[1, 'Cu'], [2, 'AgNO3']],
    products: [[1, 'CuNO32'], [2, 'Ag']],
    conditions: 'Copper wire in silver nitrate solution',
    see: 'Silver needles grow on the wire while the clear liquid turns blue.',
    why: 'Silver ions attract electrons more strongly than copper ions do. Each copper atom gives up two electrons and dissolves, and two silver atoms come out of solution.',
  },
  {
    id: 'carbon',
    title: 'Burning carbon',
    kind: 'Combustion',
    reactants: [[1, 'C'], [1, 'O2']],
    products: [[1, 'CO2']],
    conditions: 'Heat and plenty of air',
    see: 'Charcoal glows and shrinks away as an invisible gas.',
    why: 'Carbon shares all four of its outer electrons with two oxygens. With too little air it makes poisonous carbon monoxide instead.',
  },
  {
    id: 'sulfur',
    title: 'Burning sulfur',
    kind: 'Combustion',
    reactants: [[1, 'S'], [1, 'O2']],
    products: [[1, 'SO2']],
    conditions: 'A flame to start it',
    see: 'A deep blue flame and a choking, sharp-smelling gas.',
    why: 'Sulfur sits below oxygen in the same column but pulls on electrons less, so oxygen can bond to it. The gas is one cause of acid rain.',
  },
  {
    id: 'hcl',
    title: 'Hydrogen and chlorine',
    kind: 'Synthesis',
    reactants: [[1, 'H2'], [1, 'Cl2']],
    products: [[2, 'HCl']],
    conditions: 'Bright light or a spark',
    see: 'The green color vanishes with a bang.',
    why: 'Light splits a chlorine molecule, and each loose atom sets off a chain that converts thousands more. The shared electrons end up closer to chlorine.',
  },
  {
    id: 'haber',
    title: 'Making ammonia',
    kind: 'Synthesis',
    reactants: [[1, 'N2'], [3, 'H2']],
    products: [[2, 'NH3']],
    conditions: 'Iron catalyst, 400–500 °C, 100–250 atmospheres',
    see: 'Nothing to see, but it feeds much of the world through fertilizer.',
    why: 'Nitrogen’s triple bond is one of the strongest known. The iron surface helps pull it apart. It never runs to completion, so plants recycle what is left.',
    reversible: true,
  },
  {
    id: 'lightning',
    title: 'What lightning does to air',
    kind: 'Synthesis',
    reactants: [[1, 'N2'], [1, 'O2']],
    products: [[2, 'NO']],
    conditions: 'Extreme heat, such as lightning or a car engine',
    see: 'A colorless gas that turns brown as it meets more oxygen.',
    why: 'Two strong bonds break and weaker ones form, so energy has to go in. That is why air does not react with itself at room temperature.',
    reversible: true,
  },
];

const species = (id: SpeciesId): Species => SPECIES[id];

/** Atoms of each element on one side of the equation. */
export function countAtoms(terms: Term[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const [count, id] of terms) {
    for (const { symbol } of species(id).atoms) {
      counts.set(symbol, (counts.get(symbol) ?? 0) + count);
    }
  }
  return counts;
}

/** Energy change in kJ for the equation as written; negative gives off heat. */
export function reactionEnthalpy(reaction: Reaction): number {
  const total = (terms: Term[]) =>
    terms.reduce((sum, [count, id]) => sum + count * species(id).enthalpy, 0);
  return total(reaction.products) - total(reaction.reactants);
}

export const reactionElements = (reaction: Reaction): string[] => [
  ...countAtoms(reaction.reactants).keys(),
];

export interface PlacedAtom {
  symbol: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

/** Flows molecules into centred rows, returning a spot for every atom. */
function placeMolecules(terms: Term[], width: number, height: number, size: number): AtomSpot[] {
  const molecules = terms.flatMap(([count, id]) =>
    Array.from({ length: count }, () => {
      const { atoms } = species(id);
      const half = Math.max(...atoms.map(({ x }) => Math.abs(x))) + 0.5;
      return { atoms, width: (half * 2 + 0.9) * size };
    }),
  );
  const rows: Array<typeof molecules> = [[]];
  let used = 0;
  for (const molecule of molecules) {
    if (used + molecule.width > width && rows[rows.length - 1].length > 0) {
      rows.push([]);
      used = 0;
    }
    rows[rows.length - 1].push(molecule);
    used += molecule.width;
  }
  return rows.flatMap((items, r) => {
    const total = items.reduce((sum, item) => sum + item.width, 0);
    const y = (height * (r + 0.5)) / rows.length;
    let x = (width - total) / 2;
    return items.flatMap((item) => {
      const center = x + item.width / 2;
      x += item.width;
      return item.atoms.map((atom) => ({
        symbol: atom.symbol,
        x: center + atom.x * size,
        y: y + atom.y * size,
      }));
    });
  });
}

/** Pairs every starting atom with its place in the products. */
export function placeReaction(reaction: Reaction, width: number, height: number, size: number): PlacedAtom[] {
  const start = placeMolecules(reaction.reactants, width, height, size);
  const end = placeMolecules(reaction.products, width, height, size);
  return start.map((atom) => {
    const index = end.findIndex(({ symbol }) => symbol === atom.symbol);
    if (index < 0) throw new Error(`${reaction.id} is not balanced for ${atom.symbol}`);
    const [match] = end.splice(index, 1);
    return {
      symbol: atom.symbol,
      from: { x: atom.x, y: atom.y },
      to: { x: match.x, y: match.y },
    };
  });
}
