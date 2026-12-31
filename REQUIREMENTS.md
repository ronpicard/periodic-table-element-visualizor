# Requirements

## Periodic table

- The app MUST show all 118 elements in standard positions on wide screens.
- Below 720 px the table MUST fold into blocks with readable tiles and MUST NOT scroll sideways, down to 320 px.
- Every tile MUST work with touch, mouse and keyboard, and MUST be announced with its name and current value.

## Atom

- Electron configurations MUST match the NIST ground states, including exceptions, and MUST name the exception.
- Configurations NIST does not list as measured or calculated MUST be marked as predicted.
- Neutron counts MUST come from a real isotope: the most common one, or the longest-lived one.
- Orbitals MUST be computed from the hydrogen-like wavefunctions for s, p, d and f.
- The page MUST still scroll when a swipe or wheel starts on the 3D model.

## Data

- Values MUST come from the sources named in the README and be rebuilt from `data/`.
- Estimates and predictions MUST look different from measured values. Missing values MUST NOT be guessed.
- Every reaction MUST balance, and its energy MUST be calculated from formation enthalpies.

## Presentation

- Text MUST meet WCAG AA contrast.
- With reduced motion preferred, the atom MUST start paused and reactions MUST wait for the button.
- The app MUST NOT load anything from third-party hosts.

## Deployment

- Production builds MUST use the base path `/periodic-table-element-visualizor/`.
- Pushes to `main` MUST run the checks, then deploy to GitHub Pages.

## Non-goals

- Simulating chemistry. The app shows a small, checked set of reactions.
- Accounts or saved data.
