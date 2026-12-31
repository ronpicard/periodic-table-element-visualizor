import { Fragment, useEffect, useMemo, useState } from 'react';
import { findBySymbol } from '@/shared/data/elements';
import { CATEGORIES } from '@/shared/lib/categories';
import { useReducedMotion } from '@/shared/hooks/use-media-query';
import { useWidth } from '@/shared/hooks/use-width';
import { Formula } from '@/shared/components/Formula';
import { Icon } from '@/shared/components/Icon';
import {
  countAtoms,
  placeReaction,
  REACTIONS,
  reactionElements,
  reactionEnthalpy,
  SPECIES,
  type Reaction,
  type Term,
} from './reactions';

const MATTER = { s: 'solid', l: 'liquid', g: 'gas', aq: 'dissolved' };

function Side({ terms }: { terms: Term[] }) {
  return terms.map(([count, id], i) => (
    <Fragment key={id}>
      {i > 0 && <span className="equation__sign">+</span>}
      <span className="equation__term">
        <span>
          {count > 1 && <b>{count}</b>}
          <Formula>{SPECIES[id].formula}</Formula>
        </span>
        <small>
          {SPECIES[id].name}, {MATTER[SPECIES[id].matter]}
        </small>
      </span>
    </Fragment>
  ));
}

const atomTotal = (reaction: Reaction) =>
  [...countAtoms(reaction.reactants).values()].reduce((sum, count) => sum + count, 0);

function Stage({ reaction, done }: { reaction: Reaction; done: boolean }) {
  const [ref, width] = useWidth<HTMLDivElement>(600);
  const small = width < 520;
  // Reactions with few atoms have room to draw them larger.
  const few = atomTotal(reaction) <= 8;
  const height = small ? (few ? 220 : 290) : 240;
  const size = (small ? 25 : 34) * (few ? 1.4 : 1);
  const atoms = useMemo(() => placeReaction(reaction, width, height, size), [reaction, width, height, size]);
  return (
    <div className="stage" ref={ref} style={{ height }} aria-hidden="true">
      {atoms.map(({ symbol, from, to }, i) => {
        const spot = done ? to : from;
        return (
          <span
            key={i}
            style={{
              width: size,
              height: size,
              fontSize: size * 0.42,
              background: CATEGORIES[findBySymbol(symbol)!.category].color,
              transform: `translate(${spot.x - size / 2}px, ${spot.y - size / 2}px)`,
              transitionDelay: `${(i % 5) * 40}ms`,
            }}
          >
            {symbol}
          </span>
        );
      })}
    </div>
  );
}

interface ReactionLabProps {
  reactionId: string;
  /** Marks the reactions that involve this element. */
  symbol: string;
  onChange: (id: string) => void;
}

export function ReactionLab({ reactionId, symbol, onChange }: ReactionLabProps) {
  const reaction = REACTIONS.find(({ id }) => id === reactionId) ?? REACTIONS[0];
  const [done, setDone] = useState(false);
  const reduced = useReducedMotion();

  // Show the starting materials first, then let them react.
  useEffect(() => {
    setDone(false);
    if (reduced) return;
    const timer = setTimeout(() => setDone(true), 1100);
    return () => clearTimeout(timer);
  }, [reaction, reduced]);

  const energy = reactionEnthalpy(reaction);
  const releases = energy < 0;
  const atoms = [...countAtoms(reaction.reactants)];
  const uses = (item: Reaction) => reactionElements(item).includes(symbol);

  return (
    <section className="panel lab" aria-labelledby="lab-title">
      <div className="lab__list" role="group" aria-label="Choose a reaction">
        {REACTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === reaction.id}
            data-match={uses(item) || undefined}
            onClick={() => onChange(item.id)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div className="lab__main">
        <header className="lab__title">
          <h2 id="lab-title">{reaction.title}</h2>
          <p>{reaction.kind}</p>
        </header>
        <p className="equation">
          <Side terms={reaction.reactants} />
          <span className="equation__sign">{reaction.reversible ? '⇌' : '→'}</span>
          <Side terms={reaction.products} />
        </p>
        <Stage key={reaction.id} reaction={reaction} done={done} />
        <div className="lab__bar">
          <button type="button" className="button" onClick={() => setDone(!done)}>
            <Icon name={done ? 'reset' : 'play'} />
            {done ? 'Back to the start' : 'React'}
          </button>
          <p>
            Atoms on both sides:{' '}
            {atoms.map(([element, count], i) => (
              <Fragment key={element}>
                {i > 0 && ', '}
                <strong>{count}</strong> {element}
              </Fragment>
            ))}
          </p>
        </div>
        <dl className="lab__facts">
          <div>
            <dt>Energy</dt>
            <dd>
              {releases ? 'Gives off' : 'Takes in'} <strong>{Math.abs(energy).toFixed(0)} kJ</strong> for the
              amounts shown, in moles
            </dd>
          </div>
          <div>
            <dt>To start it</dt>
            <dd>{reaction.conditions}</dd>
          </div>
          <div>
            <dt>What you see</dt>
            <dd>{reaction.see}</dd>
          </div>
          <div>
            <dt>Why it happens</dt>
            <dd>{reaction.why}</dd>
          </div>
        </dl>
        <p className="note">
          Atoms are drawn flat and not to scale. Salts are shown as single units, though they form crystals or
          separate ions. Many of these are dangerous to try.
        </p>
      </div>
    </section>
  );
}
