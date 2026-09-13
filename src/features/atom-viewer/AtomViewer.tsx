import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  AtomModel,
  getViewRadiusForElement,
} from '@/features/atom-viewer/AtomModel';
import { Starfield } from '@/features/atom-viewer/Starfield';
import { ViewControls } from '@/features/atom-viewer/ViewControls';
import { ElementFacts } from '@/features/atom-viewer/ElementFacts';
import { Icon } from '@/shared/components/Icon';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '@/shared/lib/category-colors';
import type { ElementDetails } from '@/shared/types/element';
import { getMotionDelta } from './atom-motion';

interface AtomViewerProps {
  element: ElementDetails;
  onSelect: (atomicNumber: number) => void;
}

function Scene({
  element,
  viewRadius,
  playing,
  resetVersion,
  speed,
  trails,
  reducedMotion,
}: {
  element: ElementDetails;
  viewRadius: number;
  playing: boolean;
  resetVersion: number;
  speed: number;
  trails: boolean;
  reducedMotion: boolean;
}) {
  const motion = useRef({ elapsed: 0, delta: 0 });
  const currentSpeed = useRef(0);
  useFrame((_, rawDelta) => {
    const delta = getMotionDelta(rawDelta);
    currentSpeed.current = playing
      ? currentSpeed.current +
        (speed - currentSpeed.current) * (1 - Math.exp(-delta * 5))
      : 0;
    motion.current.delta = delta * currentSpeed.current;
    motion.current.elapsed += motion.current.delta;
  }, -2);
  return (
    <>
      <ambientLight intensity={0.65} />
      <pointLight position={[6, 8, 6]} intensity={1.4} color="#ffffff" />
      <pointLight position={[-5, -4, -6]} intensity={0.45} color="#a2ddd6" />
      <Starfield motion={motion} />
      <AtomModel
        key={element.atomicNumber}
        element={element}
        playing={playing}
        motion={motion}
        trails={trails}
        reducedMotion={reducedMotion}
      />
      <ViewControls
        viewRadius={viewRadius}
        playing={playing}
        resetVersion={resetVersion}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export function AtomViewer({ element, onSelect }: AtomViewerProps) {
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [resetVersion, setResetVersion] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [trails, setTrails] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const categoryColor = CATEGORY_COLORS[element.category];
  const viewRadius = getViewRadiusForElement(element);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setPlaying(false);
    };
    preference.addEventListener('change', handleChange);
    return () => preference.removeEventListener('change', handleChange);
  }, []);

  return (
    <>
      <section
        className="panel atom-viewer"
        aria-labelledby="atom-viewer-title"
        data-playing={playing}
        style={{ ['--category-color' as string]: categoryColor }}
      >
        <div className="atom-viewer__topline">
          <p className="eyebrow">
            <span className="live-dot" /> Atom explorer
          </p>
          <span className="subtle-tag">3D MODEL</span>
        </div>
        <header
          key={element.atomicNumber}
          className="atom-viewer__header element-reveal"
        >
          <div>
            <p className="atom-viewer__number">
              ELEMENT / {String(element.atomicNumber).padStart(3, '0')}
            </p>
            <h2 id="atom-viewer-title">{element.name}</h2>
            <span className="atom-viewer__category">
              <span />
              {CATEGORY_LABELS[element.category]}
            </span>
          </div>
          <span className="atom-viewer__symbol" aria-hidden="true">
            {element.symbol}
          </span>
        </header>
        <div
          className="atom-viewer__canvas-wrap"
          role="img"
          aria-label={`Interactive Bohr-style model of ${element.name}: ${element.atomicNumber} protons, ${element.neutrons} neutrons, and ${element.atomicNumber} electrons. Drag to rotate and scroll to zoom.`}
        >
          <span className="canvas-label">ATOMIC STRUCTURE</span>
          <span className="canvas-cross canvas-cross--top" aria-hidden="true">
            +
          </span>
          <span
            className="canvas-cross canvas-cross--bottom"
            aria-hidden="true"
          >
            +
          </span>
          <Canvas
            dpr={[1, 2]}
            camera={{
              position: [0, 3, viewRadius * 1.45],
              fov: 50,
              near: 0.1,
              far: 1000,
            }}
            fallback={
              <p className="canvas-fallback">
                3D preview requires WebGL. Element details are available below.
              </p>
            }
          >
            <Suspense fallback={null}>
              <Scene
                element={element}
                viewRadius={viewRadius}
                playing={playing}
                resetVersion={resetVersion}
                speed={speed}
                trails={trails}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </Canvas>
          <p className="atom-viewer__hint">
            Drag to rotate <span>·</span> Scroll to zoom
          </p>
        </div>
        <div className="atom-viewer__toolbar">
          <span>
            <span
              className={`motion-dot${playing ? ' motion-dot--active' : ''}`}
            />
            {playing ? 'In motion' : 'Paused'}
          </span>
          <div>
            <button
              type="button"
              className="icon-button"
              aria-label={playing ? 'Pause animation' : 'Play animation'}
              title={playing ? 'Pause animation' : 'Play animation'}
              onClick={() => setPlaying(!playing)}
            >
              <Icon name={playing ? 'pause' : 'play'} />
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Reset view"
              title="Reset view"
              onClick={() => setResetVersion((version) => version + 1)}
            >
              <Icon name="reset" />
            </button>
          </div>
        </div>
        <div className="motion-settings">
          <div
            className="motion-speed"
            role="group"
            aria-label="Animation speed"
          >
            {[0.5, 1, 2].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={speed === value}
                aria-label={`${value}× animation speed`}
                onClick={() => setSpeed(value)}
              >
                {value}×
              </button>
            ))}
          </div>
          <button
            type="button"
            className="trail-toggle"
            aria-pressed={trails}
            onClick={() => setTrails(!trails)}
          >
            <span aria-hidden="true" />
            Electron trails
          </button>
        </div>
        <div
          key={`details-${element.atomicNumber}`}
          className="atom-viewer__details element-reveal"
        >
          <dl className="atom-viewer__stats">
            <div>
              <dt>
                <span className="particle-dot particle-dot--proton" />
                Protons
              </dt>
              <dd>
                {element.atomicNumber}
                <small>p⁺</small>
              </dd>
            </div>
            <div>
              <dt>
                <span className="particle-dot particle-dot--neutron" />
                Neutrons
              </dt>
              <dd>
                {element.neutrons}
                <small>n⁰</small>
              </dd>
            </div>
            <div>
              <dt>
                <span className="particle-dot particle-dot--electron" />
                Electrons
              </dt>
              <dd>
                {element.atomicNumber}
                <small>e⁻</small>
              </dd>
            </div>
          </dl>
          <div className="electron-shells">
            <div className="electron-shells__header">
              <h3>Electron shells</h3>
              <span>{element.electronShells.length} occupied</span>
            </div>
            <ol>
              {element.electronShells.map((count, index) => (
                <li key={index}>
                  <span>{'KLMNOPQ'[index]}</span>
                  <strong>{count}</strong>
                </li>
              ))}
            </ol>
          </div>
          <dl className="atomic-mass">
            <dt>Atomic mass</dt>
            <dd>
              {element.atomicMass.toFixed(3)} <span>u</span>
            </dd>
          </dl>
          <p className="atom-viewer__note">
            A simplified Bohr-style model. Particle sizes and distances are
            illustrative.
          </p>
        </div>
        <nav
          className="element-navigation"
          aria-label="Explore adjacent elements"
        >
          <button
            type="button"
            disabled={element.atomicNumber === 1}
            onClick={() => onSelect(element.atomicNumber - 1)}
          >
            <Icon name="arrowLeft" />
            Previous
          </button>
          <span>
            {element.atomicNumber} <span>/ 118</span>
          </span>
          <button
            type="button"
            disabled={element.atomicNumber === 118}
            onClick={() => onSelect(element.atomicNumber + 1)}
          >
            Next
            <Icon name="arrowRight" />
          </button>
        </nav>
      </section>
      <ElementFacts element={element} />
    </>
  );
}
