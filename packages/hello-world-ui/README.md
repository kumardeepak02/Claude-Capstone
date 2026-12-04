# hello-world-ui

EPMCDMETST-76369: a minimal React + Vite + TypeScript page whose only visible content is the
heading `Hello World!`. It is a local-only app: there is no routing, state, API, CI or deployment.

## Requirements
- Node.js `^18.0.0 || >=20.0.0` (Vite 5 requires `^18 || >=20`; Jest 29 requires `>=18` among supported lines). Developed and verified with Node v24.19.0 and npm 12.2.0.
- npm. The package is self-contained: run every command inside this folder (there is no root workspace install).

## Setup and commands
```bash
npm install        # install dependencies
npm run dev        # start the Vite dev server (localhost only), open the printed URL
npm run build      # tsc && vite build -> dist/
npm run preview    # serve dist/ locally
npm run type-check # tsc --noEmit
npm run lint       # eslint src test
npm test           # jest --coverage (80% global threshold)
npm run format     # prettier --write
```
Once the dev server or preview is running, the page displays exactly `Hello World!` and nothing else.

## Known dependency advisories (accepted risk, 2026-12-04)
`npm audit` reports 8 vulnerabilities: 1 high (`vite` 5.4.21, dev-server advisories) and 7 moderate
(`esbuild` dev server, `minimatch` via `@typescript-eslint` 7.x). `npm audit --omit=dev` reports 0.
The risk is accepted because this is a local-only dev tool with no deployment; no dependency upgrades
were made. Do not expose the dev server to untrusted networks.

## Justified deviations from `.claude/rules/package-structure.md`
- No Playwright E2E (`src/e2e/`, `playwright.config.ts`, `e2e` script): omitted by decision; unit tests cover the text.
- No `DEPLOYMENT.md`: the app is local-only and has no deployment (ticket constraint C-4).
- No `.env.example` / `.env.production`: the app has no configuration.
- `index.html` lives at the package root (Vite convention), not in `public/`; there is no `public/`.
- `jest.config.cjs` instead of `jest.config.js`: `package.json` sets `"type": "module"`, so a CommonJS config needs the `.cjs` extension. It is package-local (no `../../` reference).
- Unused standard folders (`src/components`, `services`, `hooks`, `types`, `utils`, `styles`, `src/test/mocks`, `src/test/utils`) were created per the directory script but are empty; git does not track empty folders.
