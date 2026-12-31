import type { ElementCategory } from '@/shared/types/element';

export const CATEGORIES: Record<ElementCategory, { label: string; color: string }> = {
  'alkali-metal': { label: 'Alkali metals', color: '#ff8a80' },
  'alkaline-earth': { label: 'Alkaline earths', color: '#ffb469' },
  'transition-metal': { label: 'Transition metals', color: '#e8cf6a' },
  'post-transition': { label: 'Post-transition', color: '#9ccc7c' },
  metalloid: { label: 'Metalloids', color: '#4fcfae' },
  nonmetal: { label: 'Nonmetals', color: '#5fc4ee' },
  halogen: { label: 'Halogens', color: '#8aa8ff' },
  'noble-gas': { label: 'Noble gases', color: '#c79bff' },
  lanthanide: { label: 'Lanthanides', color: '#f596c5' },
  actinide: { label: 'Actinides', color: '#d9a3a3' },
  unknown: { label: 'Not yet known', color: '#a3b0ba' },
};

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as ElementCategory[];
