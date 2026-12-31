export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide'
  | 'unknown';

/** Measured quantities that can be missing or estimated. */
export type PropertyKey =
  | 'electronegativity'
  | 'radius'
  | 'ionization'
  | 'density'
  | 'melting'
  | 'boiling';

export interface NaturalIsotope {
  massNumber: number;
  /** Fraction of atoms in nature; low and high differ where it varies. */
  low: number;
  high: number;
}

export interface LongLivedIsotope {
  massNumber: number;
  halfLife: string;
}

export interface ElementRecord extends Record<PropertyKey, number | null> {
  z: number;
  symbol: string;
  /** IUPAC standard atomic weight; null when no stable isotope sets one. */
  weight: number | null;
  /** NIST ground-state shells; null where only predictions exist (Z > 108). */
  shells: string | null;
  sublimes: boolean;
  estimated: string[];
  natural: NaturalIsotope[];
  /** Longest-lived isotopes first, for elements without a standard weight. */
  longLived: LongLivedIsotope[];
}

export interface Element extends ElementRecord {
  name: string;
  category: ElementCategory;
  /** Alternative spelling or historic name used in search. */
  alias?: string;
  period: number;
  /** 1–18, or null for the f-block rows. */
  group: number | null;
}

export type ElementOccurrence = 'natural' | 'synthetic' | 'both';

export interface ElementInfo {
  discovery: string;
  uses: string;
  characteristics: string;
  occurrence: ElementOccurrence;
}
