# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0] - 2026-12-31

### Added

- s, p, d and f orbitals computed from the real wavefunctions, as surfaces or clouds that can be cut open.
- Electron configurations from NIST with orbital boxes. Exceptions such as chromium and copper are pointed out.
- Trend maps and charts for electronegativity, radius, ionization energy, density, melting point and boiling point.
- A temperature view from absolute zero to 6,000 K.
- Fourteen balanced reactions with their energy.
- Natural isotope shares, or half-lives for radioactive elements.
- Links that open a chosen element and view.
- Tests, linting and a data check, run before every deployment.

### Changed

- On phones the table folds into three blocks, and details open in a sheet.
- Element data now comes from NIST, IUPAC CIAAW, PubChem and the CRC Handbook. Estimates and predictions are marked.
- Fonts are bundled instead of loaded from Google.
- Orbit speed and trail settings are gone. Electrons are now colored by subshell.

### Fixed

- Shells were filled 2, 8, 18, 32 in order, which was wrong from potassium onward.
- Neutron counts came from rounded average weights, giving isotopes that do not occur in nature, such as copper-64.
- The table and element card were clipped on phones.
- Scrolling the page over the atom zoomed the atom instead.
- Corrected about 60 statements in the element notes.

## [1.1.0] - 2026-09-13

### Added

- `README.md`, `CHANGELOG.md`, and `REQUIREMENTS.md` per project documentation rules.
- Element search by name, symbol, or atomic number, with selectable family highlights and matching counts.
- Atom animation pause/play, reset-view controls, and previous/next element navigation.
- Glowing electron cores with optional fading trails, plus 0.5×, 1×, and 2× orbit speed controls.

### Fixed

- Nucleus protons and neutrons visible again (restored per-color instanced rendering; instance-color path failed under React Three Fiber).

### Changed

- Default selected element on load is Oganesson (Og, 118).
- Refreshed the interface with a wider periodic table, mint accents, clear group and period labels, a focused atom inspector, and element notes below the table.
- Mobile layouts keep readable element tiles in a horizontally scrollable table; atom framing adapts to the available canvas size.
- Atom animation starts paused when reduced motion is preferred.
- Element selections reveal shells in sequence and ease the camera into position without recreating the 3D canvas; reset follows a smooth arc around the nucleus.
- Electron rendering uses instanced particles and shared trail buffers; motion is synchronized and avoids large jumps after returning from a background tab.

## [1.0.0] - 2026-05-25

### Added

- Interactive periodic table for all 118 elements with category color coding and legend.
- Bohr-style 3D atom viewer (nucleus, subshell-based electron orbits, shell rings).
- Element facts panel: discovery, isotopes, common uses, notable traits, and natural vs synthetic origin.
- GitHub Actions workflow to build and deploy to GitHub Pages on each push to `main`.

### Changed

- Nucleus layout interleaves protons and neutrons with close-packed positioning and correct depth sorting.
- Electron motion uses s/p/d/f orbital planes and shell-dependent angular speeds instead of rigid spinning rings.
- UI refresh: glass panels, design tokens, category accents, and responsive full-width layout.

### Fixed

- Layout uses full viewport width on large screens (removed 1400px content cap).
