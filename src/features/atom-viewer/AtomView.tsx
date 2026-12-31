import { lazy, Suspense, useRef, useState, type KeyboardEvent } from 'react';
import type { Element } from '@/shared/types/element';
import { getModelMassNumber } from '@/shared/data/elements';
import { Icon } from '@/shared/components/Icon';
import { Segmented } from '@/shared/components/Segmented';
import { useReducedMotion } from '@/shared/hooks/use-media-query';
import {
  electronsPerShell,
  getConfiguration,
  subshellLabel,
  type Subshell,
} from '@/shared/lib/electron-configuration';
import { ORBITAL_SHAPES } from '@/shared/lib/orbitals';
import type { ViewHandle } from './Controls';
import { shellRadius } from './atom-geometry';
import { ElectronConfiguration } from './ElectronConfiguration';
import { RadialPlot } from './RadialPlot';
import type { OrbitalStyle } from './OrbitalModel';

// Three.js is large, so it arrives after the table is usable.
const AtomCanvas = lazy(() => import('./AtomCanvas'));
const ShellModel = lazy(() => import('./ShellModel').then((m) => ({ default: m.ShellModel })));
const OrbitalModel = lazy(() => import('./OrbitalModel').then((m) => ({ default: m.OrbitalModel })));

type Mode = 'shells' | 'orbitals';
const SHELLS_FROM: [number, number, number] = [0, 0.75, 1];
const ORBITALS_FROM: [number, number, number] = [0.28, 0.22, 1];
const TURN = Math.PI / 12;

const plural = (count: number, word: string) => `${count === 0 ? 'no' : count} ${word}${count === 1 ? '' : 's'}`;

export function AtomView({ element }: { element: Element }) {
  const configuration = getConfiguration(element);
  const { subshells } = configuration;
  const last = subshells[subshells.length - 1];
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<Mode>('shells');
  const [playing, setPlaying] = useState(!reduced);
  const [picked, setPicked] = useState<{ n: number; l: number } | null>(null);
  const [orientation, setOrientation] = useState(0);
  const [look, setLook] = useState<OrbitalStyle>('surface');
  const [cut, setCut] = useState(false);
  const view = useRef<ViewHandle>(null);

  // Keep the chosen orbital between elements while the new atom also has it.
  const current: Subshell =
    subshells.find(({ n, l }) => n === picked?.n && l === picked.l) ?? last;
  const shapes = ORBITAL_SHAPES[current.l];
  const shape = shapes[Math.min(orientation, shapes.length - 1)];
  const shells = electronsPerShell(subshells);
  const mass = getModelMassNumber(element);
  const moving = playing && !(reduced && mode === 'orbitals');

  const choose = ({ n, l }: { n: number; l: number }) => {
    if (l !== current.l) setOrientation(0);
    setPicked({ n, l });
    setMode('orbitals');
  };

  const handleKeys = (event: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => view.current?.rotate(-TURN, 0),
      ArrowRight: () => view.current?.rotate(TURN, 0),
      ArrowUp: () => view.current?.rotate(0, -TURN),
      ArrowDown: () => view.current?.rotate(0, TURN),
      '+': () => view.current?.zoom(0.85),
      '=': () => view.current?.zoom(0.85),
      '-': () => view.current?.zoom(1.18),
      '0': () => view.current?.reset(),
    };
    const action = actions[event.key];
    if (!action || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    action();
  };

  const description =
    mode === 'shells'
      ? `Model of ${element.name}-${mass}: ${element.z} protons and ${mass - element.z} neutrons, with electrons on shells of ${shells.join(', ')}.`
      : `Shape of the ${current.n}${shape.label} orbital.`;

  return (
    <div className="atom">
      <div className="atom__stage">
        <div
          className="atom__canvas"
          role="application"
          aria-label={`${description} Arrow keys turn it, plus and minus zoom.`}
          tabIndex={0}
          onKeyDown={handleKeys}
        >
          <Suspense fallback={<p className="atom__loading">Loading the 3D model…</p>}>
            <AtomCanvas
              handle={view}
              radius={mode === 'shells' ? shellRadius(shells.length - 1) + 0.2 : 4.3}
              from={mode === 'shells' ? SHELLS_FROM : ORBITALS_FROM}
              playing={moving}
            >
              {mode === 'shells' ? (
                <ShellModel
                  key={element.z}
                  protons={element.z}
                  neutrons={mass - element.z}
                  subshells={subshells}
                  playing={playing}
                />
              ) : (
                <OrbitalModel
                  n={current.n}
                  l={current.l}
                  orientation={shapes.indexOf(shape)}
                  look={look}
                  cut={cut}
                />
              )}
            </AtomCanvas>
          </Suspense>
        </div>
        <Segmented
          className="atom__mode"
          label="Model"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'shells', label: 'Shells' },
            { value: 'orbitals', label: 'Orbitals' },
          ]}
        />
        <div className="atom__tools">
          <button
            type="button"
            className="icon-button"
            aria-label={playing ? 'Pause motion' : 'Play motion'}
            onClick={() => setPlaying(!playing)}
          >
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          <button type="button" className="icon-button" aria-label="Zoom out" onClick={() => view.current?.zoom(1.18)}>
            <Icon name="minus" />
          </button>
          <button type="button" className="icon-button" aria-label="Zoom in" onClick={() => view.current?.zoom(0.85)}>
            <Icon name="plus" />
          </button>
          <button type="button" className="icon-button" aria-label="Reset view" onClick={() => view.current?.reset()}>
            <Icon name="reset" />
          </button>
        </div>
      </div>

      {mode === 'shells' ? (
        <div className="atom__caption">
          <p className="particles">
            <span data-kind="proton">
              <strong>{element.z}</strong> protons
            </span>
            <span data-kind="neutron">
              <strong>{mass - element.z}</strong> neutrons
            </span>
            <span>
              <strong>{element.z}</strong> electrons
            </span>
          </p>
          <ol className="shell-list" aria-label="Electrons in each shell">
            {shells.map((count, i) => (
              <li key={i}>
                <span>{'KLMNOPQ'[i]}</span>
                <strong>{count}</strong>
              </li>
            ))}
          </ol>
          <p className="note">
            Shown as {element.name}-{mass}, the {element.natural.length > 0 ? 'most common' : 'longest-lived'}{' '}
            isotope. Electron colors match the boxes below. Electrons do not really travel in rings, and the nucleus is drawn thousands of times too
            large.
          </p>
        </div>
      ) : (
        <div className="atom__caption">
          <div className="chips" role="group" aria-label={`Orientation of the ${subshellLabel(current)} orbital`}>
            {shapes.map((item, i) => (
              <button key={item.label} type="button" aria-pressed={item === shape} onClick={() => setOrientation(i)}>
                {current.n}
                {item.label[0]}
                <sub>{item.label.slice(1)}</sub>
              </button>
            ))}
          </div>
          <div className="atom__options">
            <Segmented
              label="Drawing style"
              value={look}
              onChange={setLook}
              options={[
                { value: 'surface', label: 'Surface' },
                { value: 'cloud', label: 'Cloud' },
              ]}
            />
            <label className="check">
              <input type="checkbox" checked={cut} onChange={(event) => setCut(event.target.checked)} />
              Cut open
            </label>
          </div>
          <p>
            {look === 'surface'
              ? 'The electron is inside this surface 90% of the time.'
              : 'Each dot is one place the electron might be found.'}{' '}
            Orange and blue mark opposite signs of the wave. It has{' '}
            {plural(current.n - current.l - 1, 'spherical gap')} and {plural(current.l, 'gap')} through the
            center, where the electron is never found.
          </p>
          <RadialPlot n={current.n} l={current.l} />
          <p className="note">
            Exact shapes for a one-electron atom, scaled to fit. In {element.name.toLowerCase()} the other
            electrons change the size, not the basic shape.
          </p>
        </div>
      )}

      <ElectronConfiguration
        element={element}
        configuration={configuration}
        active={mode === 'orbitals' ? current : null}
        onPick={choose}
      />
    </div>
  );
}
