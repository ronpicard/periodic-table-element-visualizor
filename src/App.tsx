import { lazy, Suspense, useMemo, useState } from 'react';
import { PeriodicTable } from '@/features/periodic-table';
import { getElementByNumber } from '@/shared/data/elements';
import { enrichElement } from '@/shared/lib/enrich-element';
import type { Element } from '@/shared/types/element';
import { Icon } from '@/shared/components/Icon';

const AtomViewer = lazy(() =>
  import('@/features/atom-viewer').then((module) => ({
    default: module.AtomViewer,
  })),
);

export default function App() {
  const [selectedAtomicNumber, setSelectedAtomicNumber] = useState(118);

  const selectedElement = useMemo(() => {
    const element =
      getElementByNumber(selectedAtomicNumber) ?? getElementByNumber(1)!;
    return enrichElement(element);
  }, [selectedAtomicNumber]);

  const handleSelect = (element: Element) => {
    setSelectedAtomicNumber(element.atomicNumber);
  };

  return (
    <div className="app">
      <div className="app__masthead">
        <a className="app__brand" href="#">
          <Icon name="atom" /> elemental<span>.</span>
        </a>
        <span className="app__edition">A field guide to matter</span>
        <span className="app__status">
          <span /> Interactive atom explorer
        </span>
      </div>
      <header className="app__hero">
        <div>
          <p className="eyebrow">The periodic table, brought to life</p>
          <h1>
            A universe of <span>elements.</span>
          </h1>
          <p className="app__lede">
            Explore the building blocks of everything. One atom at a time.
          </p>
        </div>
        <div
          className="app__index"
          aria-label="118 elements, 7 periods, 18 groups"
        >
          <div>
            <strong>118</strong>
            <span>Elements</span>
          </div>
          <div>
            <strong>07</strong>
            <span>Periods</span>
          </div>
          <div>
            <strong>18</strong>
            <span>Groups</span>
          </div>
        </div>
      </header>

      <main className="app__layout">
        <PeriodicTable
          selectedAtomicNumber={selectedAtomicNumber}
          onSelect={handleSelect}
        />
        <Suspense
          fallback={
            <section
              className="panel atom-viewer atom-viewer--loading"
              aria-label="Loading viewer"
            >
              <p>Loading 3D viewer…</p>
            </section>
          }
        >
          <AtomViewer
            element={selectedElement}
            onSelect={setSelectedAtomicNumber}
          />
        </Suspense>
      </main>
      <footer className="app__footer">
        <span>Stay curious. Everything starts with an atom.</span>
        <span>Bohr-style visualization · Not to scale</span>
      </footer>
    </div>
  );
}
