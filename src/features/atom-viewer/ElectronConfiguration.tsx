import type { Element } from '@/shared/types/element';
import {
  fillOrbitals,
  splitCore,
  SUBSHELL_COLORS,
  SUBSHELL_LETTERS,
  subshellLabel,
  type Configuration,
  type Subshell,
} from '@/shared/lib/electron-configuration';

/** Written order: by main shell, as in 3d⁵ 4s¹. */
const written = (subshells: Subshell[]) => [...subshells].sort((a, b) => a.n - b.n || a.l - b.l);

export function Notation({ z, subshells }: { z: number; subshells: Subshell[] }) {
  const { core, outer } = splitCore(z, subshells);
  return (
    <span className="notation">
      {core && `[${core}] `}
      {written(outer).map((subshell) => (
        <span key={subshellLabel(subshell)}>
          {subshellLabel(subshell)}
          <sup>{subshell.electrons}</sup>
        </span>
      ))}
    </span>
  );
}

interface ElectronConfigurationProps {
  element: Element;
  configuration: Configuration;
  active: { n: number; l: number } | null;
  onPick: (subshell: { n: number; l: number }) => void;
}

export function ElectronConfiguration({ element, configuration, active, onPick }: ElectronConfigurationProps) {
  const { subshells, predicted, expected } = configuration;
  const { core, outer } = splitCore(element.z, subshells);
  const inner = subshells.filter((subshell) => !outer.includes(subshell));
  const isActive = (s: Subshell) => active?.n === s.n && active.l === s.l;

  return (
    <section className="config" aria-labelledby="config-title">
      <header>
        <h3 id="config-title">Electron configuration</h3>
        {predicted && <span className="tag">Predicted</span>}
      </header>
      <p className="config__notation">
        <Notation z={element.z} subshells={subshells} />
      </p>
      {expected && (
        <p className="callout">
          <strong>An exception.</strong> The usual filling order would give{' '}
          <Notation z={element.z} subshells={expected} />. These levels are so close in energy that the real
          atom settles differently.
        </p>
      )}
      <div className="boxes">
        {outer.map((subshell) => {
          const letter = SUBSHELL_LETTERS[subshell.l];
          return (
            <button
              key={subshellLabel(subshell)}
              type="button"
              className="boxes__row"
              style={{ ['--subshell' as string]: SUBSHELL_COLORS[letter] }}
              aria-pressed={isActive(subshell)}
              aria-label={`Show the ${subshellLabel(subshell)} orbital, ${subshell.electrons} electrons`}
              onClick={() => onPick(subshell)}
            >
              <span>{subshellLabel(subshell)}</span>
              {fillOrbitals(subshell).map((count, i) => (
                <i key={i}>{['', '↑', '↑↓'][count]}</i>
              ))}
            </button>
          );
        })}
      </div>
      {core && (
        <div className="config__core">
          <span>[{core}] core</span>
          {inner.map((subshell) => (
            <button
              key={subshellLabel(subshell)}
              type="button"
              aria-pressed={isActive(subshell)}
              aria-label={`Show the ${subshellLabel(subshell)} orbital`}
              onClick={() => onPick(subshell)}
            >
              {subshellLabel(subshell)}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
