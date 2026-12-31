import { useEffect, useMemo, useRef, useState } from 'react';
import { ElementPanel } from '@/features/element-panel';
import { ElementSearch, FamilyKey, PeriodicTable, PHASES } from '@/features/periodic-table';
import { ReactionLab, REACTIONS, reactionElements } from '@/features/reactions';
import { StateChart, StateControls } from '@/features/states';
import { TrendChart, TrendControls } from '@/features/trends';
import { Icon } from '@/shared/components/Icon';
import { Segmented } from '@/shared/components/Segmented';
import { ELEMENTS, getElement, isEstimated } from '@/shared/data/elements';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { useUrlState, type View, type ViewState } from '@/shared/hooks/use-url-state';
import { CATEGORIES } from '@/shared/lib/categories';
import { phaseAt } from '@/shared/lib/phase';
import { formatValue, getProperty } from '@/shared/lib/properties';
import type { ElementCategory } from '@/shared/types/element';

const VIEW_OPTIONS: Array<{ value: View; label: string }> = [
  { value: 'families', label: 'Families' },
  { value: 'trends', label: 'Trends' },
  { value: 'states', label: 'States' },
  { value: 'reactions', label: 'Reactions' },
];

const IN_REACTIONS = new Set(REACTIONS.flatMap(reactionElements));

/** One line about the selected element that suits the current view. */
function summarize(state: ViewState): string {
  const element = getElement(state.z);
  if (state.view === 'trends') {
    const { label, unit } = getProperty(state.property);
    const value = element[state.property];
    if (value === null) return `${label} not known`;
    const suffix = isEstimated(element, state.property) ? ' (estimated)' : '';
    return `${label} ${formatValue(state.property, value)} ${unit}${suffix}`;
  }
  if (state.view === 'states') {
    const { phase, predicted } = phaseAt(element, state.kelvin);
    return `${PHASES[phase].label} at ${state.kelvin.toLocaleString('en-US')} K${predicted ? ' (predicted)' : ''}`;
  }
  return element.category === 'unknown' ? 'Family not yet known' : CATEGORIES[element.category].label;
}

export default function App() {
  const [state, update] = useUrlState();
  const [family, setFamily] = useState<ElementCategory | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const beside = useMediaQuery('(min-width: 1100px)');
  const sheet = useRef<HTMLDialogElement>(null);
  const element = getElement(state.z);
  const reaction = REACTIONS.find(({ id }) => id === state.reaction) ?? REACTIONS[0];

  useEffect(() => {
    const dialog = sheet.current;
    if (!dialog) return;
    if (sheetOpen && !beside) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) dialog.close();
  }, [sheetOpen, beside]);

  const highlight = useMemo(() => {
    if (state.view === 'reactions') return { bright: new Set(reactionElements(reaction)), part: IN_REACTIONS };
    if (state.view === 'families' && family) {
      const members = ELEMENTS.filter(({ category }) => category === family);
      return { bright: new Set(members.map(({ symbol }) => symbol)) };
    }
    return null;
  }, [state.view, reaction, family]);

  const select = (z: number, open: boolean) => {
    const { symbol } = getElement(z);
    // In the reactions view, jump to a reaction this element takes part in.
    const match =
      state.view === 'reactions' && !reactionElements(reaction).includes(symbol)
        ? REACTIONS.find((item) => reactionElements(item).includes(symbol))
        : undefined;
    update(match ? { z, reaction: match.id } : { z });
    // Elsewhere the summary bar shows what matters, so the table stays put.
    if (open && state.view === 'families') setSheetOpen(true);
  };
  const pick = (z: number) => update({ z });

  const panel = (
    <ElementPanel
      element={element}
      kelvin={state.kelvin}
      onSelect={pick}
      onShowTrend={(property) => {
        update({ view: 'trends', property });
        setSheetOpen(false);
      }}
    />
  );

  return (
    <div className="app">
      <header className="masthead">
        <h1>
          <Icon name="atom" />
          elemental<span>.</span>
          <span className="visually-hidden"> Interactive periodic table</span>
        </h1>
        <ElementSearch
          onSelect={(z) => {
            pick(z);
            setSheetOpen(true);
          }}
        />
        <Segmented
          className="views"
          label="Color the table by"
          options={VIEW_OPTIONS}
          value={state.view}
          onChange={(view) => update({ view })}
        />
      </header>

      <main>
        <div className="workspace">
          {state.view === 'reactions' && (
            <ReactionLab
              reactionId={reaction.id}
              symbol={element.symbol}
              onChange={(id) => update({ reaction: id })}
            />
          )}
          <PeriodicTable state={state} highlight={highlight} onSelect={select}>
            {state.view === 'families' && <FamilyKey active={family} onChange={setFamily} />}
            {state.view === 'trends' && (
              <TrendControls
                property={state.property}
                onChange={(property) => update({ property })}
                onSelect={pick}
              />
            )}
            {state.view === 'states' && (
              <StateControls kelvin={state.kelvin} onChange={(kelvin) => update({ kelvin })} />
            )}
            {state.view === 'reactions' && (
              <p className="controls__text">
                The bright tiles take part in this reaction. The half-bright ones appear in others: select one to
                see it.
              </p>
            )}
          </PeriodicTable>
          {state.view === 'trends' && (
            <TrendChart property={state.property} selected={state.z} onSelect={pick} />
          )}
          {state.view === 'states' && <StateChart kelvin={state.kelvin} selected={state.z} onSelect={pick} />}
        </div>
        {beside && <aside className="panel side">{panel}</aside>}
      </main>

      <footer>
        <p>
          Data: <a href="https://www.nist.gov/pml/atomic-spectra-database">NIST</a> ground states and ionization
          energies, <a href="https://www.ciaaw.org/">IUPAC CIAAW</a> atomic weights and isotopes,{' '}
          <a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/">PubChem</a> and the CRC Handbook for the
          rest. Dashed tiles are estimates or predictions.
        </p>
        <p>
          <a href="https://github.com/ronpicard/periodic-table-element-visualizor">Source code</a>
        </p>
      </footer>

      {!beside && (
        <>
          <button type="button" className="dock" onClick={() => setSheetOpen(true)}>
            <span
              className="dock__symbol"
              style={{ ['--family' as string]: CATEGORIES[element.category].color }}
            >
              {element.symbol}
            </span>
            <span className="dock__text">
              <strong>{element.name}</strong>
              <span>{summarize(state)}</span>
            </span>
            <span className="dock__open">
              Details
              <Icon name="up" />
            </span>
          </button>
          <dialog
            ref={sheet}
            className="sheet"
            aria-label={`${element.name} details`}
            onClose={() => setSheetOpen(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) setSheetOpen(false);
            }}
          >
            {sheetOpen && (
              <div className="sheet__body">
                <button
                  type="button"
                  className="icon-button sheet__close"
                  aria-label="Close"
                  onClick={() => setSheetOpen(false)}
                >
                  <Icon name="close" />
                </button>
                {panel}
              </div>
            )}
          </dialog>
        </>
      )}
    </div>
  );
}
