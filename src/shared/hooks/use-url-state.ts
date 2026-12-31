import { useEffect, useState } from 'react';
import { findBySymbol, getElement } from '@/shared/data/elements';
import { PROPERTIES } from '@/shared/lib/properties';
import { MAX_TEMPERATURE, ROOM_TEMPERATURE } from '@/shared/lib/phase';
import type { PropertyKey } from '@/shared/types/element';

export const VIEWS = ['families', 'trends', 'states', 'reactions'] as const;
export type View = (typeof VIEWS)[number];

export interface ViewState {
  z: number;
  view: View;
  property: PropertyKey;
  kelvin: number;
  reaction: string;
}

const DEFAULTS: ViewState = {
  z: 118,
  view: 'families',
  property: 'electronegativity',
  kelvin: Math.round(ROOM_TEMPERATURE),
  reaction: 'salt',
};

/** Reads links like #Fe/trends/melting, #Hg/states/298 or #Na/reactions/salt. */
export function parseHash(hash: string): ViewState {
  const [symbol = '', view = '', detail = ''] = hash.replace(/^#/, '').split('/');
  const state = { ...DEFAULTS };
  state.z = findBySymbol(symbol)?.z ?? DEFAULTS.z;
  if ((VIEWS as readonly string[]).includes(view)) state.view = view as View;
  if (state.view === 'trends' && PROPERTIES.some(({ key }) => key === detail)) {
    state.property = detail as PropertyKey;
  }
  if (state.view === 'states' && /^\d{1,4}$/.test(detail)) {
    state.kelvin = Math.min(MAX_TEMPERATURE, Number(detail));
  }
  if (state.view === 'reactions' && /^[a-z]+$/.test(detail)) state.reaction = detail;
  return state;
}

export function formatHash(state: ViewState): string {
  const { symbol } = getElement(state.z);
  const detail = {
    families: '',
    trends: `/${state.property}`,
    states: `/${state.kelvin}`,
    reactions: `/${state.reaction}`,
  }[state.view];
  return state.view === 'families' ? `#${symbol}` : `#${symbol}/${state.view}${detail}`;
}

/** App state that survives a reload and can be shared as a link. */
export function useUrlState() {
  const [state, setState] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    // Wait for sliders to settle: browsers limit how often the URL may change.
    const timer = setTimeout(() => {
      const hash = formatHash(state);
      if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
    }, 250);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const read = () => setState(parseHash(window.location.hash));
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const update = (patch: Partial<ViewState>) => setState((current) => ({ ...current, ...patch }));
  return [state, update] as const;
}
