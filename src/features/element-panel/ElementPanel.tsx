import { useState } from 'react';
import type { Element, PropertyKey } from '@/shared/types/element';
import { formatWeight } from '@/shared/data/elements';
import { getElementInfo, OCCURRENCE_LABELS } from '@/shared/data/element-info';
import { AtomView } from '@/features/atom-viewer';
import { Icon } from '@/shared/components/Icon';
import { Segmented } from '@/shared/components/Segmented';
import { CATEGORIES } from '@/shared/lib/categories';
import { Isotopes } from './Isotopes';
import { PropertyList } from './PropertyList';

type Tab = 'atom' | 'numbers' | 'story';

interface ElementPanelProps {
  element: Element;
  kelvin: number;
  onSelect: (z: number) => void;
  onShowTrend: (property: PropertyKey) => void;
}

export function ElementPanel({ element, kelvin, onSelect, onShowTrend }: ElementPanelProps) {
  const [tab, setTab] = useState<Tab>('atom');
  const { color, label } = CATEGORIES[element.category];
  const info = getElementInfo(element.z);

  return (
    <article className="element" style={{ ['--family' as string]: color }} aria-labelledby="element-name">
      <header className="element__head">
        <div className="element__symbol" aria-hidden="true">
          <small>{element.z}</small>
          {element.symbol}
        </div>
        <div className="element__title">
          <h2 id="element-name">{element.name}</h2>
          <p>
            {label === 'Not yet known' ? 'Family not yet known' : label}
            {element.group !== null && `, group ${element.group}`}, period {element.period}
          </p>
          <p>
            Atomic weight <strong>{formatWeight(element)}</strong>
          </p>
        </div>
        <nav aria-label="Neighboring elements">
          <button
            type="button"
            className="icon-button"
            aria-label="Previous element"
            disabled={element.z === 1}
            onClick={() => onSelect(element.z - 1)}
          >
            <Icon name="left" />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Next element"
            disabled={element.z === 118}
            onClick={() => onSelect(element.z + 1)}
          >
            <Icon name="right" />
          </button>
        </nav>
      </header>
      <Segmented
        className="element__tabs"
        label="Element details"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'atom', label: 'Atom' },
          { value: 'numbers', label: 'Properties' },
          { value: 'story', label: 'Story' },
        ]}
      />
      {tab === 'atom' && <AtomView element={element} />}
      {tab === 'numbers' && <PropertyList element={element} kelvin={kelvin} onShowTrend={onShowTrend} />}
      {tab === 'story' && (
        <div className="story">
          <p className="story__lead">{info.characteristics}</p>
          <h3>Discovery</h3>
          <p>{info.discovery}</p>
          <h3>Uses</h3>
          <p>{info.uses}</p>
          <h3>Isotopes</h3>
          <p>{OCCURRENCE_LABELS[info.occurrence]}.</p>
          <Isotopes element={element} />
        </div>
      )}
    </article>
  );
}
