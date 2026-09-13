import type { ElementCategory } from '@/shared/types/element';

export const CATEGORY_COLORS: Record<ElementCategory, string> = {
  'alkali-metal': '#ed929b',
  'alkaline-earth': '#e9b883',
  'transition-metal': '#d4c481',
  'post-transition': '#89bba2',
  metalloid: '#77c9bb',
  nonmetal: '#8ab8de',
  halogen: '#acade8',
  'noble-gas': '#c5a0dc',
  lanthanide: '#d79eaf',
  actinide: '#b8a1ce',
  unknown: '#a0aab7',
};

export const CATEGORY_LABELS: Record<ElementCategory, string> = {
  'alkali-metal': 'Alkali metal',
  'alkaline-earth': 'Alkaline earth',
  'transition-metal': 'Transition metal',
  'post-transition': 'Post-transition',
  metalloid: 'Metalloid',
  nonmetal: 'Nonmetal',
  halogen: 'Halogen',
  'noble-gas': 'Noble gas',
  lanthanide: 'Lanthanide',
  actinide: 'Actinide',
  unknown: 'Unknown',
};
