import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ELEMENTS,
  findBySymbol,
  formatWeight,
  getElement,
  getModelMassNumber,
  isEstimated,
  searchElements,
} from './elements';
import { ELEMENT_INFO } from './element-info';

const table = (name: string) =>
  readFileSync(`data/${name}.csv`, 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => line.split(','));

describe('element data', () => {
  it('has 118 elements in order with names, notes and unique symbols', () => {
    expect(ELEMENTS.map((element) => element.z)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1));
    expect(new Set(ELEMENTS.map((element) => element.symbol)).size).toBe(118);
    expect(ELEMENT_INFO).toHaveLength(118);
  });

  it('matches the CIAAW standard atomic weights', () => {
    for (const [z, symbol, weight] of table('ciaaw-atomic-weights')) {
      const element = getElement(Number(z));
      expect(element.symbol).toBe(symbol);
      expect(element.weight).toBe(weight ? Number(weight) : null);
    }
  });

  it('matches the NIST ionization energies and flags the calculated ones', () => {
    for (const [z, , energy, kind] of table('nist-ground-states')) {
      const element = getElement(Number(z));
      expect(element.ionization).toBe(Number(energy));
      if (element.z > 1) expect(isEstimated(element, 'ionization')).toBe(kind !== 'measured');
    }
    expect(ELEMENTS.slice(108).every((element) => element.ionization === null)).toBe(true);
  });

  it('agrees with well-known reference values', () => {
    const fe = findBySymbol('Fe')!;
    expect(fe).toMatchObject({ weight: 55.845, electronegativity: 1.83, period: 4, group: 8 });
    expect(fe.melting).toBeCloseTo(1811, 0);
    expect(findBySymbol('F')!.electronegativity).toBe(3.98);
    expect(findBySymbol('Hg')!.melting).toBeCloseTo(234.32, 1);
    expect(findBySymbol('Os')!.density!).toBeGreaterThan(findBySymbol('Ir')!.density!);
  });

  it('marks every superheavy property as estimated or missing', () => {
    for (const element of ELEMENTS.slice(108)) {
      for (const key of ['electronegativity', 'radius', 'ionization', 'density', 'melting', 'boiling'] as const) {
        expect(element[key] === null || isEstimated(element, key)).toBe(true);
      }
    }
  });

  it('gives isotope shares that add up to 100%', () => {
    for (const element of ELEMENTS.filter(({ natural }) => natural.length > 0)) {
      const low = element.natural.reduce((sum, iso) => sum + iso.low, 0);
      const high = element.natural.reduce((sum, iso) => sum + iso.high, 0);
      expect(low).toBeLessThanOrEqual(1.002);
      expect(high).toBeGreaterThanOrEqual(0.998);
    }
  });

  it('models a real isotope, not a rounded average', () => {
    // Copper averages 63.5 and silver 107.9, but no natural Cu-64 or Ag-108 exists.
    expect(getModelMassNumber(findBySymbol('Cu')!)).toBe(63);
    expect(getModelMassNumber(findBySymbol('Ag')!)).toBe(107);
    expect(getModelMassNumber(findBySymbol('Pb')!)).toBe(208);
    expect(formatWeight(findBySymbol('Tc')!)).toBe('[97]');
  });

  it('places groups and periods', () => {
    const place = (symbol: string) => {
      const { period, group } = findBySymbol(symbol)!;
      return [period, group];
    };
    expect(place('H')).toEqual([1, 1]);
    expect(place('He')).toEqual([1, 18]);
    expect(place('Al')).toEqual([3, 13]);
    expect(place('La')).toEqual([6, 3]);
    expect(place('Gd')).toEqual([6, null]);
    expect(place('Hf')).toEqual([6, 4]);
    expect(place('Og')).toEqual([7, 18]);
  });

  it('searches by symbol, number, name and British spelling', () => {
    expect(searchElements('fe')[0].symbol).toBe('Fe');
    expect(searchElements('79')[0].symbol).toBe('Au');
    expect(searchElements('caesium')[0].symbol).toBe('Cs');
    expect(searchElements('tin')[0].symbol).toBe('Sn');
    expect(searchElements('zzz')).toEqual([]);
  });
});
