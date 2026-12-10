# hello-claude-web

EPMCDMETST-78214: a minimal Web UI (plain HTML + vanilla TypeScript, built with Vite) that displays `Hello Claude!`.

## Prerequisites

- Node `^18.0.0 || >=20.0.0` and npm.
- npm registry access for `npm install`.

## Commands

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start the Vite dev server (localhost only) |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint over `src` and `test` |
| `npm run type-check` | `tsc --noEmit` |
| `npm test` | Vitest (jsdom) with v8 coverage, 80% threshold |
| `npm run format` | Prettier over `src` and `test` |

## Expected result

Opening the printed localhost URL shows a single heading reading `Hello Claude!` and nothing else.

## Security note

Do not pass `--host` to `dev` or `preview`; the servers must stay bound to localhost.

## Accepted deviations from `.claude/rules/package-structure.md`

No `DEPLOYMENT.md`, Playwright `e2e/` or `playwright.config.ts`, `services/`, `hooks/`, `styles/`,
`.module.scss`, `App.tsx`, `jest.config.js` or `tsconfig.app.json`. Vitest replaces Jest, and a single
`tsconfig.json` is used. Tests live in `test/` (mirroring `src/`). These are user-accepted exceptions (NFR-2).
