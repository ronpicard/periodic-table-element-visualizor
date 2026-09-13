import { useMemo, useState } from 'react';
import { ElementTile } from '@/features/periodic-table/ElementTile';
import { Icon } from '@/shared/components/Icon';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '@/shared/lib/category-colors';
import { ELEMENTS } from '@/shared/data/elements';
import type { Element, ElementCategory } from '@/shared/types/element';

interface PeriodicTableProps {
  selectedAtomicNumber: number;
  onSelect: (element: Element) => void;
}

const LEGEND_CATEGORIES = Object.keys(CATEGORY_LABELS) as ElementCategory[];

export function PeriodicTable({
  selectedAtomicNumber,
  onSelect,
}: PeriodicTableProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ElementCategory | null>(null);
  const selected = ELEMENTS.find(
    (element) => element.atomicNumber === selectedAtomicNumber,
  )!;
  const matches = useMemo(() => {
    const search = query.trim().toLowerCase();
    return ELEMENTS.filter(
      (element) =>
        (!category || element.category === category) &&
        (!search ||
          element.name.toLowerCase().includes(search) ||
          element.symbol.toLowerCase().includes(search) ||
          String(element.atomicNumber) === search),
    );
  }, [query, category]);
  const matchingNumbers = new Set(
    matches.map((element) => element.atomicNumber),
  );
  const filtering = Boolean(query.trim() || category);

  return (
    <section
      className="panel periodic-table"
      aria-labelledby="periodic-table-title"
    >
      <header className="periodic-table__header">
        <div className="periodic-table__heading">
          <h2 id="periodic-table-title" className="panel__title">
            Periodic table
          </h2>
          <span className="subtle-tag">01 — 118</span>
        </div>
        <form
          className="element-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const search = query.trim().toLowerCase();
            const exactMatch = matches.find((element) =>
              [
                element.name.toLowerCase(),
                element.symbol.toLowerCase(),
                String(element.atomicNumber),
              ].includes(search),
            );
            const match = exactMatch ?? matches[0];
            if (match) onSelect(match);
          }}
        >
          <Icon name="search" />
          <input
            aria-label="Search elements"
            placeholder="Name, symbol, or number…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setQuery('');
            }}
          />
          {query && (
            <button
              className="icon-button"
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery('')}
            >
              <Icon name="close" />
            </button>
          )}
        </form>
      </header>
      <p className="periodic-table__scroll-hint">
        Swipe to explore all 18 groups <span aria-hidden="true">↔</span>
      </p>

      <div
        className="periodic-table__scroll"
        tabIndex={0}
        role="region"
        aria-label="Periodic table, scroll horizontally on smaller screens"
      >
        <div
          className="periodic-table__grid"
          role="group"
          aria-label="Periodic table of elements"
        >
          {Array.from({ length: 18 }, (_, index) => (
            <span
              key={`group-${index}`}
              className="table-axis"
              style={{ gridRow: 1, gridColumn: index + 2 }}
            >
              {index + 1}
            </span>
          ))}
          {Array.from({ length: 7 }, (_, index) => (
            <span
              key={`period-${index}`}
              className="table-axis table-axis--period"
              style={{ gridRow: index + 2, gridColumn: 1 }}
            >
              {index + 1}
            </span>
          ))}
          <div
            className="table-feature"
            style={{
              ['--element-color' as string]: CATEGORY_COLORS[selected.category],
            }}
          >
            <div
              key={selected.atomicNumber}
              className="table-feature__tile element-reveal"
              aria-hidden="true"
            >
              <span>{selected.atomicNumber}</span>
              <strong>{selected.symbol}</strong>
              <small>{selected.atomicMass.toFixed(3)}</small>
            </div>
            <div className="table-feature__copy">
              <span className="eyebrow">A closer look</span>
              <strong>{selected.name}</strong>
              <p>
                Select an element.
                <br />
                Discover what&apos;s inside.
              </p>
            </div>
            <Icon name="arrowUpRight" className="table-feature__arrow" />
          </div>
          {ELEMENTS.map((element) => (
            <ElementTile
              key={element.atomicNumber}
              element={element}
              selected={element.atomicNumber === selectedAtomicNumber}
              dimmed={filtering && !matchingNumbers.has(element.atomicNumber)}
              onSelect={onSelect}
            />
          ))}
          <span className="series-label" style={{ gridRow: 10 }}>
            <span>58–71</span> Lanthanides <span>↳</span>
          </span>
          <span className="series-label" style={{ gridRow: 11 }}>
            <span>90–103</span> Actinides <span>↳</span>
          </span>
        </div>
      </div>

      <div className="periodic-table__legend-wrap">
        <div className="periodic-table__legend-header">
          <p className="eyebrow">Element families</p>
          <p className="filter-status" role="status">
            {filtering
              ? `${matches.length} matching element${matches.length === 1 ? '' : 's'}`
              : 'Select a family to highlight'}
            {filtering && (
              <button
                type="button"
                onClick={() => {
                  setCategory(null);
                  setQuery('');
                }}
              >
                Clear
              </button>
            )}
          </p>
        </div>
        <div
          className="periodic-table__legend"
          role="group"
          aria-label="Highlight element family"
        >
          {LEGEND_CATEGORIES.map((family) => (
            <button
              type="button"
              key={family}
              aria-pressed={category === family}
              className={
                category && category !== family ? 'legend-filter--dimmed' : ''
              }
              onClick={() => setCategory(category === family ? null : family)}
              style={{ ['--element-color' as string]: CATEGORY_COLORS[family] }}
            >
              <span className="periodic-table__legend-swatch" />
              {CATEGORY_LABELS[family]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
