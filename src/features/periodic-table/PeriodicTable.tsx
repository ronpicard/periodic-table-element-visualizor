import { useMemo, useRef, type KeyboardEvent, type ReactNode } from 'react';
import type { ViewState } from '@/shared/hooks/use-url-state';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { getFoldedSections, getWideCells, moveFocus, type Cell, type Direction } from './table-layout';
import { paintTile, type Highlight } from './tile-paint';

const wideCells = getWideCells();
const foldedSections = getFoldedSections();
const KEYS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

// One continuous coordinate space, so arrow keys can cross between blocks.
const foldedCells: Cell[] = foldedSections.flatMap((section, i) =>
  section.cells.map((cell) => ({ ...cell, row: cell.row + i * 20 })),
);

interface PeriodicTableProps {
  state: ViewState;
  highlight: Highlight | null;
  /** Selects an element; `open` is false when just moving with arrow keys. */
  onSelect: (z: number, open: boolean) => void;
  /** The current view's controls, set into the table's empty corner. */
  children: ReactNode;
}

export function PeriodicTable({ state, highlight, onSelect, children }: PeriodicTableProps) {
  const folded = useMediaQuery('(max-width: 719px)');
  const root = useRef<HTMLDivElement>(null);
  const cells = folded ? foldedCells : wideCells;

  const handleKeys = (event: KeyboardEvent) => {
    const direction = KEYS[event.key];
    if (!direction || !(event.target instanceof HTMLElement) || !event.target.dataset.z) return;
    event.preventDefault();
    const next = moveFocus(cells, Number(event.target.dataset.z), direction);
    root.current?.querySelector<HTMLButtonElement>(`[data-z="${next}"]`)?.focus();
    onSelect(next, false);
  };

  const tiles = useMemo(
    () =>
      new Map(
        cells.map(({ element }) => [element.z, { element, paint: paintTile(element, state, highlight) }]),
      ),
    [cells, state, highlight],
  );

  const renderTile = ({ element, row, column }: Cell) => {
    const { paint } = tiles.get(element.z)!;
    const selected = element.z === state.z;
    return (
      <button
        key={element.z}
        type="button"
        className="tile"
        data-z={element.z}
        data-predicted={paint.predicted || undefined}
        data-missing={paint.missing || undefined}
        data-dimmed={paint.dimmed || undefined}
        style={{ ...paint.style, gridRow: row, gridColumn: column }}
        aria-pressed={selected}
        aria-label={`${element.name}, ${element.z}${paint.spoken ? `, ${paint.spoken}` : ''}`}
        title={element.name}
        tabIndex={selected ? 0 : -1}
        onClick={() => onSelect(element.z, true)}
      >
        <span className="tile__number">{element.z}</span>
        <span className="tile__symbol">{element.symbol}</span>
        {paint.note ? (
          <span className="tile__note">{paint.note}</span>
        ) : (
          <span className="tile__name" data-long={element.name.length > 8 || undefined}>{element.name}</span>
        )}
      </button>
    );
  };

  if (folded) {
    return (
      <div className="table-folded" ref={root} onKeyDown={handleKeys}>
        {children}
        {foldedSections.map((section) => (
          <section key={section.id} className="block" aria-label={section.title}>
            <h2>{section.title}</h2>
            <div className="block__body">
              <div className="block__periods" aria-hidden="true">
                {section.rows.map(({ row, label }) => (
                  <span key={row} style={{ gridRow: row }}>
                    {label}
                  </span>
                ))}
              </div>
              <div
                className="block__grid"
                style={{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))` }}
              >
                {section.cells.map(renderTile)}
              </div>
              {section.groups.length > 0 && (
                <div
                  className="block__groups"
                  aria-hidden="true"
                  style={{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))` }}
                >
                  {section.groups.map((group) => (
                    <span key={group}>{group}</span>
                  ))}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="table-wide" ref={root} onKeyDown={handleKeys} role="group" aria-label="Periodic table">
      <div className="table-wide__groups" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <div className="table-wide__grid">
        <div className="table-wide__corner">{children}</div>
        {wideCells.map(renderTile)}
        <p className="table-wide__range" style={{ gridRow: 8 }}>
          58–71
        </p>
        <p className="table-wide__range" style={{ gridRow: 9 }}>
          90–103
        </p>
      </div>
    </div>
  );
}
