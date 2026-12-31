import type { CSSProperties } from 'react';
import type { Element } from '@/shared/types/element';
import type { ViewState } from '@/shared/hooks/use-url-state';
import { isEstimated } from '@/shared/data/elements';
import { CATEGORIES } from '@/shared/lib/categories';
import { phaseAt, type Phase } from '@/shared/lib/phase';
import { formatTile, getProperty, normalize, rampColor, rampInk } from '@/shared/lib/properties';

export const PHASES: Record<Phase, { label: string; mark: string; color: string; ink: string }> = {
  solid: { label: 'Solid', mark: 'S', color: '#55677a', ink: '#ffffff' },
  liquid: { label: 'Liquid', mark: 'L', color: '#58b4ff', ink: '#06131f' },
  gas: { label: 'Gas', mark: 'G', color: '#ffbf6b', ink: '#1f1303' },
  unknown: { label: 'Not known', mark: '?', color: '#1c262b', ink: '#b4c0c4' },
};

export interface Highlight {
  bright: ReadonlySet<string>;
  part?: ReadonlySet<string>;
}

export interface TilePaint {
  style: CSSProperties;
  /** Small text under the symbol. */
  note: string;
  /** Read out after the element name. */
  spoken: string;
  predicted: boolean;
  missing: boolean;
  /** Faded because the current highlight leaves it out; 'part' fades less. */
  dimmed: false | 'full' | 'part';
}

/** How one tile looks in the current view. */
export function paintTile(
  element: Element,
  state: ViewState,
  highlight: Highlight | null,
): TilePaint {
  const base = { note: '', spoken: '', predicted: false, missing: false, dimmed: false as const };
  if (state.view === 'trends') {
    const definition = getProperty(state.property);
    const value = element[state.property];
    if (value === null) {
      return { ...base, style: {}, note: '–', spoken: 'no value', missing: true };
    }
    const t = normalize(definition, value);
    const text = formatTile(state.property, value);
    const predicted = isEstimated(element, state.property);
    return {
      ...base,
      style: { background: rampColor(t), color: rampInk(t) },
      note: text,
      spoken: `${text} ${definition.unit}${predicted ? ', estimated' : ''}`,
      predicted,
    };
  }
  if (state.view === 'states') {
    const { phase, predicted } = phaseAt(element, state.kelvin);
    const look = PHASES[phase];
    return {
      ...base,
      style: { background: look.color, color: look.ink },
      note: look.mark,
      spoken: `${look.label}${predicted ? ', predicted' : ''}`,
      predicted,
      missing: phase === 'unknown',
    };
  }
  const { color, label } = CATEGORIES[element.category];
  return {
    ...base,
    style: {
      background: `color-mix(in oklab, ${color} 24%, #0f171a)`,
      color: `color-mix(in oklab, ${color} 45%, #ffffff)`,
    },
    spoken: label,
    dimmed:
      highlight === null || highlight.bright.has(element.symbol)
        ? false
        : highlight.part?.has(element.symbol)
          ? 'part'
          : 'full',
  };
}
