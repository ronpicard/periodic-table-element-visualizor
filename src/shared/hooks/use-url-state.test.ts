import { describe, expect, it } from 'vitest';
import { formatHash, parseHash } from './use-url-state';

describe('links', () => {
  it.each(['#Fe', '#Fe/trends/melting', '#Hg/states/77', '#Na/reactions/salt'])('round-trips %s', (hash) =>
    expect(formatHash(parseHash(hash))).toBe(hash),
  );

  it('falls back safely on bad input', () => {
    expect(formatHash(parseHash('#<script>/nope'))).toBe('#Og');
    expect(parseHash('#Fe/trends/__proto__').property).toBe('electronegativity');
    expect(parseHash('#Fe/states/9999').kelvin).toBe(6000);
  });
});
