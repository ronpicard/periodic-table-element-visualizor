# Agent guide

- Use Node 22. Run `npm run lint`, `npm test` and `npm run build` before pushing. A push to `main` deploys.
- Never edit `src/shared/data/elements.generated.json` by hand. Change `data/` and run `npm run data`.
- Cite a source for every new value. Mark estimates and predictions, and leave unknown values empty.
- Import features through their `index.ts`. Keep chemistry and math in `src/shared/lib/`, free of React.
- Check layout at 320, 390, 768, 1280 and 1920 px. Nothing may scroll sideways.
- Keep the repository name's spelling: it is part of the live URL.
