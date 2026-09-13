import { OCCURRENCE_LABELS } from '@/shared/data/element-info';
import { CATEGORY_COLORS } from '@/shared/lib/category-colors';
import type { ElementDetails } from '@/shared/types/element';

export function ElementFacts({ element }: { element: ElementDetails }) {
  return (
    <section
      className="panel element-facts"
      aria-labelledby="element-facts-title"
      style={{
        ['--category-color' as string]: CATEGORY_COLORS[element.category],
      }}
    >
      <header className="element-facts__header">
        <div>
          <p className="eyebrow">Beyond the atom</p>
          <h2 id="element-facts-title">
            Getting to know {element.name.toLowerCase()}
          </h2>
        </div>
        <span className="element-facts__symbol" aria-hidden="true">
          {element.symbol}
        </span>
      </header>
      <dl
        key={element.atomicNumber}
        className="element-facts__list element-reveal"
      >
        <div>
          <dt>
            <span>01</span> Discovery
          </dt>
          <dd>{element.info.discovery}</dd>
        </div>
        <div>
          <dt>
            <span>02</span> Common uses
          </dt>
          <dd>{element.info.uses}</dd>
        </div>
        <div>
          <dt>
            <span>03</span> Notable traits
          </dt>
          <dd>{element.info.characteristics}</dd>
        </div>
        <div>
          <dt>
            <span>04</span> Known isotopes
          </dt>
          <dd>{element.info.isotopes}</dd>
        </div>
        <div>
          <dt>
            <span>05</span> Origin
          </dt>
          <dd>{OCCURRENCE_LABELS[element.info.occurrence]}</dd>
        </div>
      </dl>
    </section>
  );
}
