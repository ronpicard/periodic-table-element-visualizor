import { describe, expect, it } from 'vitest';
import { ELEMENTS, findBySymbol } from '@/shared/data/elements';
import { kelvinToSlider, phaseAt, ROOM_TEMPERATURE, sliderToKelvin } from './phase';
import { getRange, normalize, PROPERTIES } from './properties';

const at = (symbol: string, kelvin: number) => phaseAt(findBySymbol(symbol)!, kelvin);

describe('states of matter', () => {
  it('has two measured liquids and eleven gases at room temperature', () => {
    const measured = (phase: string) =>
      ELEMENTS.filter((e) => {
        const result = phaseAt(e, ROOM_TEMPERATURE);
        return result.phase === phase && !result.predicted;
      }).map((e) => e.symbol);
    expect(measured('liquid')).toEqual(['Br', 'Hg']);
    expect(measured('gas')).toEqual(['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn']);
  });

  it('handles helium, sublimation and missing data', () => {
    expect(at('He', 0).phase).toBe('liquid');
    expect(at('C', 4000).phase).toBe('solid');
    expect(at('C', 4200).phase).toBe('gas');
    expect(at('As', 1000).phase).toBe('gas');
    expect(at('Rf', 298)).toEqual({ phase: 'solid', predicted: true });
    expect(at('Rf', 3000).phase).toBe('unknown');
    expect(at('Pa', 3000)).toEqual({ phase: 'liquid', predicted: true });
    expect(at('Cn', 298)).toEqual({ phase: 'liquid', predicted: true });
    expect(at('Og', 298)).toEqual({ phase: 'solid', predicted: true });
  });

  it('changes exactly at the melting and boiling points', () => {
    const { melting, boiling } = findBySymbol('Fe')!;
    expect(at('Fe', melting! - 0.01).phase).toBe('solid');
    expect(at('Fe', melting!).phase).toBe('liquid');
    expect(at('Fe', boiling!).phase).toBe('gas');
  });

  it('melts before it boils, for every element', () => {
    for (const { melting, boiling } of ELEMENTS) {
      if (melting !== null && boiling !== null) expect(melting).toBeLessThan(boiling);
    }
  });

  it('round-trips slider positions', () => {
    for (const kelvin of [0, 77, 298, 1811, 6000]) {
      expect(Math.abs(sliderToKelvin(kelvinToSlider(kelvin)) - kelvin)).toBeLessThan(8);
    }
  });
});

describe('trends', () => {
  it('finds the expected extremes', () => {
    const ends = Object.fromEntries(
      PROPERTIES.map(({ key }) => [key, `${getRange(key).min.symbol} ${getRange(key).max.symbol}`]),
    );
    expect(ends).toEqual({
      electronegativity: 'Fr F',
      radius: 'H Cs',
      ionization: 'Cs He',
      density: 'H Os',
      melting: 'H W',
      boiling: 'He Re',
    });
  });

  it('scales every known value into 0–1', () => {
    for (const property of PROPERTIES)
      for (const element of ELEMENTS) {
        const value = element[property.key];
        if (value === null) continue;
        const t = normalize(property, value);
        expect(t).toBeGreaterThanOrEqual(0);
        expect(t).toBeLessThanOrEqual(1);
      }
  });
});
