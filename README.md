# Periodic Table Element Visualizer

An interactive periodic table for phones and desktops. Pick any of the 118 elements to see its atom in 3D, the real shapes of its orbitals, how it compares with every other element, when it melts and boils, and a few reactions it takes part in.

**Live site:** [ronpicard.github.io/periodic-table-element-visualizor](https://ronpicard.github.io/periodic-table-element-visualizor/)

## What you can do

- **Families:** color the table by family and pick one out.
- **Atom:** turn a shell model with the correct electrons in each shell, or view the s, p, d and f orbitals as surfaces or clouds. Cut them open to see the gaps inside. Elements that break the usual filling order say so.
- **Trends:** color the table by electronegativity, radius, ionization energy, density, melting point or boiling point, with a chart of all elements below.
- **States:** drag the temperature from absolute zero to 6,000 K and watch elements melt and boil.
- **Reactions:** step through 14 balanced reactions, with the energy each gives off or takes in.

On a phone the table folds into three blocks, so nothing scrolls sideways. Arrow keys move between elements, `/` starts a search, and the address bar keeps a link to what you are viewing, such as `#Fe/trends/melting`.

## Quickstart

Requires **Node.js 22+**.

```bash
npm ci
npm run dev
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Test the data, electron configurations, orbitals, reactions and layout |
| `npm run lint` | Check code style |
| `npm run build` | Check types and build to `dist/` |
| `npm run data` | Rebuild the element data from `data/` |
| `npm run data:check` | Confirm the built data matches `data/` |

## Where the data comes from

The tables in [`data/`](data/) are merged into one file by [`scripts/build-element-data.mjs`](scripts/build-element-data.mjs).

| Data | Source |
| --- | --- |
| Ground-state electron configurations and ionization energies | [NIST Atomic Spectra Database](https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html) |
| Atomic weights, natural isotopes and longest-lived isotopes | [IUPAC CIAAW](https://www.ciaaw.org/) |
| Electronegativity | [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/) and the CRC Handbook |
| Melting points, boiling points and densities | CRC Handbook, through [mendeleev](https://github.com/lmmentel/mendeleev) (MIT), and PubChem for gas densities |
| Single-bond covalent radii | Pyykkö and Atsumi, 2009 |
| Copernicium and oganesson melting and boiling points | Predictions by Mewes and colleagues: [copernicium](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6916354/), [oganesson](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7814676/) |
| Reaction energies | CODATA Key Values, NIST-JANAF and the CRC Handbook |

Estimated and predicted values have dashed tiles, hollow chart dots or a label. Missing values stay blank instead of being guessed.

## What is simplified

- Electrons do not travel in rings. The shell model only counts them.
- Orbital shapes are exact for a one-electron atom. Other electrons change their size.
- States are for pure elements at normal air pressure.

## Project layout

```text
data/                    Source tables
scripts/                 Data build
src/
├── features/
│   ├── atom-viewer/     3D shells, orbitals and electron configuration
│   ├── element-panel/   Element details
│   ├── periodic-table/  Wide and folded tables, search and family key
│   ├── reactions/       Reactions and the reaction player
│   ├── states/          Temperature controls and chart
│   └── trends/          Trend controls and chart
└── shared/              Data access, chemistry and orbital math, common parts
```

Pushes to `main` run the checks and publish to GitHub Pages through [deploy-pages.yml](.github/workflows/deploy-pages.yml). See [REQUIREMENTS.md](REQUIREMENTS.md) and [CHANGELOG.md](CHANGELOG.md) for details.

## License

[MIT](LICENSE). The bundled DM Sans and Manrope fonts use the SIL Open Font License.
