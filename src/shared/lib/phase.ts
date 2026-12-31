import type { Element } from '@/shared/types/element';
import { isEstimated } from '@/shared/data/elements';

export type Phase = 'solid' | 'liquid' | 'gas' | 'unknown';

export interface PhaseResult {
  phase: Phase;
  /** Based on an estimated or predicted transition temperature. */
  predicted: boolean;
}

export const ROOM_TEMPERATURE = 298.15;
export const MAX_TEMPERATURE = 6000;

/** The state of a pure element at 1 atm and the given temperature. */
export function phaseAt(element: Element, kelvin: number): PhaseResult {
  const { melting, boiling, sublimes } = element;
  const meltingGuess = isEstimated(element, 'melting');
  const boilingGuess = isEstimated(element, 'boiling');

  if (melting === null && boiling === null) {
    // Too short-lived to measure. Theory expects solids near room temperature.
    return Math.abs(kelvin - ROOM_TEMPERATURE) <= 25
      ? { phase: 'solid', predicted: true }
      : { phase: 'unknown', predicted: false };
  }
  if (boiling !== null && kelvin >= boiling) return { phase: 'gas', predicted: boilingGuess };
  if (sublimes) return { phase: 'solid', predicted: false };
  // Helium stays liquid down to absolute zero at 1 atm.
  if (melting === null) return { phase: 'liquid', predicted: false };
  if (kelvin < melting) return { phase: 'solid', predicted: meltingGuess };
  // Melted, but nobody has measured where it boils.
  if (boiling === null) return { phase: 'liquid', predicted: true };
  return { phase: 'liquid', predicted: meltingGuess };
}

/** A square curve gives the crowded low temperatures more slider room. */
export const sliderToKelvin = (position: number) =>
  Math.round(MAX_TEMPERATURE * (position / 1000) ** 2);
export const kelvinToSlider = (kelvin: number) =>
  Math.round(1000 * Math.sqrt(kelvin / MAX_TEMPERATURE));

export const toCelsius = (kelvin: number) => kelvin - 273.15;
export const toFahrenheit = (kelvin: number) => toCelsius(kelvin) * 1.8 + 32;
