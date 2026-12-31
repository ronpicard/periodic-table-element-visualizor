import { describe, expect, it } from 'vitest';
import { ELEMENTS, findBySymbol } from '@/shared/data/elements';
import {
  electronsPerShell,
  fillOrbitals,
  getConfiguration,
  madelungConfiguration,
  splitCore,
  subshellLabel,
  type Subshell,
} from './electron-configuration';

const text = (subshells: Subshell[]) =>
  subshells.map((s) => `${subshellLabel(s)}${s.electrons}`).join(' ');
const outer = (symbol: string) => {
  const element = findBySymbol(symbol)!;
  const { core, outer: shells } = splitCore(element.z, getConfiguration(element).subshells);
  return `[${core}] ${text(shells)}`;
};

describe('electron configuration', () => {
  it('holds exactly Z electrons without overfilling a subshell', () => {
    for (const element of ELEMENTS) {
      const { subshells } = getConfiguration(element);
      expect(subshells.reduce((sum, s) => sum + s.electrons, 0)).toBe(element.z);
      for (const s of subshells) {
        expect(s.electrons).toBeLessThanOrEqual(4 * s.l + 2);
        expect(s.l).toBeLessThan(s.n);
      }
    }
  });

  it('finds exactly the known exceptions to the filling rule', () => {
    const exceptions = ELEMENTS.filter((element) => getConfiguration(element).expected).map(
      (element) => element.symbol,
    );
    expect(exceptions.join(' ')).toBe(
      'Cr Cu Nb Mo Ru Rh Pd Ag La Ce Gd Pt Au Ac Th Pa U Np Cm Lr',
    );
  });

  it.each([
    ['Cr', '[Ar] 4s1 3d5'],
    ['Cu', '[Ar] 4s1 3d10'],
    ['Pd', '[Kr] 4d10'],
    ['Gd', '[Xe] 6s2 4f7 5d1'],
    ['Au', '[Xe] 6s1 4f14 5d10'],
    ['U', '[Rn] 7s2 5f3 6d1'],
    ['Lr', '[Rn] 7s2 5f14 7p1'],
    ['Ar', '[Ne] 3s2 3p6'],
  ])('%s is %s', (symbol, expected) => expect(outer(symbol)).toBe(expected));

  it('fills shells correctly past argon', () => {
    const shells = (symbol: string) =>
      electronsPerShell(getConfiguration(findBySymbol(symbol)!).subshells);
    expect(shells('K')).toEqual([2, 8, 8, 1]);
    expect(shells('Fe')).toEqual([2, 8, 14, 2]);
    expect(shells('Pd')).toEqual([2, 8, 18, 18]);
    expect(shells('U')).toEqual([2, 8, 18, 32, 21, 9, 2]);
  });

  it('labels only the elements beyond hassium as predicted', () => {
    expect(ELEMENTS.filter((e) => getConfiguration(e).predicted).map((e) => e.z)).toEqual([
      109, 110, 111, 112, 113, 114, 115, 116, 117, 118,
    ]);
    expect(text(madelungConfiguration(118)).endsWith('7p6')).toBe(true);
  });

  it("spreads electrons by Hund's rule", () => {
    expect(fillOrbitals({ n: 2, l: 1, electrons: 4 })).toEqual([2, 1, 1]);
    expect(fillOrbitals({ n: 3, l: 2, electrons: 5 })).toEqual([1, 1, 1, 1, 1]);
  });
});
