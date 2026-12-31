import type { ElementCategory } from '@/shared/types/element';
import { CATEGORIES, CATEGORY_KEYS } from '@/shared/lib/categories';

interface FamilyKeyProps {
  active: ElementCategory | null;
  onChange: (category: ElementCategory | null) => void;
}

/** Colour key for the element families; pressing one picks it out. */
export function FamilyKey({ active, onChange }: FamilyKeyProps) {
  return (
    <div className="family-key" role="group" aria-label="Highlight a family">
      {CATEGORY_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={active === key}
          onClick={() => onChange(active === key ? null : key)}
        >
          <span style={{ background: CATEGORIES[key].color }} />
          {CATEGORIES[key].label}
        </button>
      ))}
    </div>
  );
}
