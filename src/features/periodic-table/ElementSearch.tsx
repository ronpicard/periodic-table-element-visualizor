import { useEffect, useId, useRef, useState } from 'react';
import { searchElements } from '@/shared/data/elements';
import { Icon } from '@/shared/components/Icon';

export function ElementSearch({ onSelect }: { onSelect: (z: number) => void }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const results = searchElements(query).slice(0, 6);
  const showing = open && query.trim() !== '';

  useEffect(() => {
    const focusOnSlash = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea, dialog');
      if (event.key !== '/' || typing || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      input.current?.focus();
    };
    window.addEventListener('keydown', focusOnSlash);
    return () => window.removeEventListener('keydown', focusOnSlash);
  }, []);

  const choose = (z: number) => {
    setQuery('');
    setOpen(false);
    input.current?.blur();
    onSelect(z);
  };

  return (
    <div className="search">
      <Icon name="search" />
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-label="Find an element"
        aria-expanded={showing}
        aria-controls={listId}
        aria-activedescendant={showing && results[active] ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        placeholder="Find an element"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setQuery('');
            setOpen(false);
          } else if (event.key === 'Enter' && results[active]) {
            choose(results[active].z);
          } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const step = event.key === 'ArrowDown' ? 1 : -1;
            setActive((active + step + results.length) % Math.max(1, results.length));
          }
        }}
      />
      {showing && (
        <ul id={listId} role="listbox" aria-label="Matching elements">
          {results.map((element, i) => (
            <li
              key={element.z}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // Keep focus in the box, so the list is still open on click.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(element.z)}
            >
              <strong>{element.symbol}</strong>
              {element.name}
              <span>{element.z}</span>
            </li>
          ))}
          {results.length === 0 && <li className="search__empty">No element matches “{query}”.</li>}
        </ul>
      )}
    </div>
  );
}
