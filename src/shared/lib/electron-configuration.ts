import type { Element } from '@/shared/types/element';

export const SUBSHELL_LETTERS = ['s', 'p', 'd', 'f'] as const;
export type SubshellLetter = (typeof SUBSHELL_LETTERS)[number];

export const SUBSHELL_COLORS: Record<SubshellLetter, string> = {
  s: '#6cc4ff',
  p: '#ffd166',
  d: '#5fe0b0',
  f: '#c09bff',
};

export interface Subshell {
  n: number;
  l: number;
  electrons: number;
}

const CORES: Record<string, string> = {
  He: '1s2',
  Ne: '[He].2s2.2p6',
  Ar: '[Ne].3s2.3p6',
  Kr: '[Ar].3d10.4s2.4p6',
  Cd: '[Kr].4d10.5s2',
  Xe: '[Cd].5p6',
  Hg: '[Xe].4f14.5d10.6s2',
  Rn: '[Hg].6p6',
};

/** Every subshell in the order the Madelung (n + l) rule fills it. */
export const FILL_ORDER: ReadonlyArray<Omit<Subshell, 'electrons'>> = Array.from(
  { length: 8 },
  (_, i) => i + 1,
)
  .flatMap((n) =>
    [0, 1, 2, 3].filter((l) => l < n).map((l) => ({ n, l })),
  )
  .sort((a, b) => a.n + a.l - (b.n + b.l) || a.n - b.n);

const capacity = (l: number) => 2 * (2 * l + 1);
export const subshellLabel = ({ n, l }: { n: number; l: number }) =>
  `${n}${SUBSHELL_LETTERS[l]}`;

/** Parses NIST notation such as "[Ar].3d5.4s", expanding the core. */
export function parseShells(notation: string): Subshell[] {
  return notation.split('.').flatMap((token) => {
    const core = /^\[(\w+)\]$/.exec(token);
    if (core) {
      const shells = CORES[core[1]];
      if (!shells) throw new Error(`Unknown core ${token}`);
      return parseShells(shells);
    }
    const match = /^(\d)([spdf])(\d*)$/.exec(token);
    if (!match) throw new Error(`Cannot read subshell "${token}"`);
    return [
      {
        n: Number(match[1]),
        l: SUBSHELL_LETTERS.indexOf(match[2] as SubshellLetter),
        electrons: match[3] ? Number(match[3]) : 1,
      },
    ];
  });
}

/** The textbook configuration, filling each subshell in turn. */
export function madelungConfiguration(z: number): Subshell[] {
  const result: Subshell[] = [];
  let remaining = z;
  for (const { n, l } of FILL_ORDER) {
    if (remaining === 0) break;
    const electrons = Math.min(remaining, capacity(l));
    result.push({ n, l, electrons });
    remaining -= electrons;
  }
  return result;
}

const fillIndex = ({ n, l }: { n: number; l: number }) =>
  FILL_ORDER.findIndex((item) => item.n === n && item.l === l);

export interface Configuration {
  /** Occupied subshells in filling order. */
  subshells: Subshell[];
  /** True for Z > 108, where no measured or evaluated ground state exists. */
  predicted: boolean;
  /** The rule-of-thumb answer, when the real one differs. */
  expected: Subshell[] | null;
}

const signature = (subshells: Subshell[]) =>
  subshells.map((s) => `${subshellLabel(s)}${s.electrons}`).join(' ');

export function getConfiguration(element: Pick<Element, 'z' | 'shells'>): Configuration {
  const rule = madelungConfiguration(element.z);
  if (!element.shells) return { subshells: rule, predicted: true, expected: null };
  const subshells = parseShells(element.shells).sort((a, b) => fillIndex(a) - fillIndex(b));
  return {
    subshells,
    predicted: false,
    expected: signature(subshells) === signature(rule) ? null : rule,
  };
}

/** Electrons in each main shell (K, L, M…). */
export function electronsPerShell(subshells: Subshell[]): number[] {
  const shells: number[] = [];
  for (const { n, electrons } of subshells) {
    while (shells.length < n) shells.push(0);
    shells[n - 1] += electrons;
  }
  return shells;
}

const NOBLE_CORES = [
  [86, 'Rn'],
  [54, 'Xe'],
  [36, 'Kr'],
  [18, 'Ar'],
  [10, 'Ne'],
  [2, 'He'],
] as const;

/** Splits off the largest noble-gas core that is smaller than the atom. */
export function splitCore(z: number, subshells: Subshell[]) {
  const core = NOBLE_CORES.find(([size]) => size < z);
  if (!core) return { core: null, outer: subshells };
  const inside = new Set(madelungConfiguration(core[0]).map(subshellLabel));
  return {
    core: core[1],
    outer: subshells.filter((s) => !inside.has(subshellLabel(s))),
  };
}

/** Hund's rule: one electron per orbital first, then pairs. */
export function fillOrbitals({ l, electrons }: Subshell): number[] {
  const orbitals = 2 * l + 1;
  return Array.from({ length: orbitals }, (_, i) =>
    electrons > orbitals + i ? 2 : electrons > i ? 1 : 0,
  );
}
