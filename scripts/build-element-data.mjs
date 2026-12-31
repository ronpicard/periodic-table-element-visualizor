// Merges the source tables in data/ into the one JSON file the app loads.
// Usage: node scripts/build-element-data.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const target = new URL('src/shared/data/elements.generated.json', root);

function readTable(name) {
  const [head, ...lines] = readFileSync(new URL(`data/${name}.csv`, root), 'utf8')
    .trim()
    .split('\n');
  const keys = head.split(',');
  return lines.map((line) => {
    const cells = line.split(',');
    return Object.fromEntries(keys.map((key, i) => [key, cells[i] ?? '']));
  });
}

const number = (text) => (text === '' ? null : Number(text));
const byZ = (rows) => Map.groupBy(rows, (row) => Number(row.z));

const groundStates = byZ(readTable('nist-ground-states'));
const weights = byZ(readTable('ciaaw-atomic-weights'));
const abundances = byZ(readTable('ciaaw-isotopic-abundances'));
const radioactive = byZ(readTable('ciaaw-radioactive'));

/** "4.21(16) Ma" -> "4.21 Ma": drop the uncertainty digits, keep the unit. */
const halfLife = (text) => text.replace(/\([^)]*\)/, '');

const UNIT_SECONDS = { ms: 1e-3, s: 1, min: 60, h: 3600, d: 86400, a: 3.156e7, ka: 3.156e10, Ma: 3.156e13 };
const seconds = (text) => {
  const [value, unit] = halfLife(text).split(' ');
  if (!(unit in UNIT_SECONDS)) throw new Error(`Unknown half-life unit: ${text}`);
  return Number(value) * UNIT_SECONDS[unit];
};

const elements = readTable('properties').map((row) => {
  const z = Number(row.z);
  const nist = groundStates.get(z)?.[0];
  const estimated = row.estimated ? row.estimated.split(' ') : [];
  // Hydrogen's theoretical value is an exact calculation, not an estimate.
  if (nist && nist.kind !== 'measured' && z !== 1) estimated.push('ionization');

  const natural = (abundances.get(z) ?? []).map((iso) => ({
    massNumber: Number(iso.mass_number),
    // Elements whose make-up varies in nature are published as a range.
    low: Number(iso.low),
    high: Number(iso.high),
  }));
  const longLived = (radioactive.get(z) ?? [])
    .map((iso) => ({ massNumber: Number(iso.mass_number), halfLife: halfLife(iso.half_life), t: seconds(iso.half_life) }))
    .sort((a, b) => b.t - a.t)
    .map(({ massNumber, halfLife }) => ({ massNumber, halfLife }));

  return {
    z,
    symbol: row.symbol,
    weight: number(weights.get(z)?.[0].weight ?? ''),
    shells: nist?.ground_shells ?? null,
    ionization: number(nist?.ionization_ev ?? ''),
    electronegativity: number(row.electronegativity_pauling),
    radius: number(row.covalent_radius_pm),
    melting: number(row.melting_k),
    boiling: number(row.boiling_k),
    sublimes: row.sublimes === '1',
    density: number(row.density_g_cm3),
    estimated,
    natural,
    longLived,
  };
});

const output = `[\n${elements.map((element) => JSON.stringify(element)).join(',\n')}\n]\n`;

if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== output) {
    console.error('elements.generated.json is out of date. Run npm run data.');
    process.exit(1);
  }
} else {
  writeFileSync(target, output);
}
