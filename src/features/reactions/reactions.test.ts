import { describe, expect, it } from 'vitest';
import { findBySymbol } from '@/shared/data/elements';
import { countAtoms, placeReaction, REACTIONS, reactionEnthalpy, SPECIES } from './reactions';

/** Independent count from the written formula, such as "Cu(NO3)2". */
function parseFormula(formula: string): Map<string, number> {
  const flat = formula.replace(/\(([^)]+)\)(\d+)/g, (_, group: string, n: string) =>
    group.repeat(Number(n)),
  );
  const counts = new Map<string, number>();
  for (const [, symbol, n] of flat.matchAll(/([A-Z][a-z]?)(\d*)/g)) {
    counts.set(symbol, (counts.get(symbol) ?? 0) + Number(n || 1));
  }
  return counts;
}

describe('reactions', () => {
  it('draws each formula with the right atoms', () => {
    for (const species of Object.values(SPECIES)) {
      const drawn = new Map<string, number>();
      for (const { symbol } of species.atoms) drawn.set(symbol, (drawn.get(symbol) ?? 0) + 1);
      expect(drawn).toEqual(parseFormula(species.formula));
      for (const symbol of drawn.keys()) expect(findBySymbol(symbol)).toBeDefined();
    }
  });

  it.each(REACTIONS.map((reaction) => [reaction.id, reaction] as const))('%s is balanced', (_, reaction) => {
    expect(countAtoms(reaction.reactants)).toEqual(countAtoms(reaction.products));
    const total = [...countAtoms(reaction.reactants).values()].reduce((a, b) => a + b, 0);
    expect(placeReaction(reaction, 600, 260, 30)).toHaveLength(total);
  });

  it('gives accepted energy changes', () => {
    const energy = (id: string) => reactionEnthalpy(REACTIONS.find((r) => r.id === id)!);
    expect(energy('water')).toBeCloseTo(-571.66, 1);
    expect(energy('electrolysis')).toBeCloseTo(571.66, 1);
    expect(energy('haber')).toBeCloseTo(-91.88, 1);
    expect(energy('thermite')).toBeCloseTo(-851.5, 1);
    expect(energy('acid')).toBeCloseTo(-153.39, 1);
    expect(energy('lightning')).toBeGreaterThan(0);
  });

  it('keeps every atom on the stage at phone and desktop sizes', () => {
    for (const reaction of REACTIONS)
      for (const [width, height, size] of [[340, 300, 22], [640, 260, 32]]) {
        for (const { from, to } of placeReaction(reaction, width, height, size)) {
          for (const { x, y } of [from, to]) {
            expect(x).toBeGreaterThan(size / 2 - 1);
            expect(x).toBeLessThan(width - size / 2 + 1);
            expect(y).toBeGreaterThan(size / 2 - 1);
            expect(y).toBeLessThan(height - size / 2 + 1);
          }
        }
      }
  });
});
