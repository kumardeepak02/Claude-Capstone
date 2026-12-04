# EPMCDMETST-76369: As a new user testing the system setup, I want the application to display the text "Hello World!", So that I can verify that the development environment and deployment pipeline are working correctly

## Scope and Traceability
Source: [01-requirements.md](./01-requirements.md) (approved). Scope: a single static React page that shows "Hello World!". CI, deployment configuration, console output and HTTP endpoints are out of scope (C-1, C-4).

| Requirement | Addressed by |
|---|---|
| FR-1 | `App` component rendered by `main.tsx` into the page |
| FR-2 | Text defined once as the literal `Hello World!` in `App.tsx` |
| FR-3 | React web page served by Vite |
| FR-4 | `App` renders only one `<h1>` containing the text; no other visible content |
| FR-5 | New package `packages/hello-world-ui/` |
| NFR-1 | `npm run dev` starts the app; the text is visible in a browser |
| NFR-2 | React + Vite + TypeScript |

## Recommendation
Required behavior: create `packages/hello-world-ui/`, a client-side React app. `App.tsx` renders `<h1>Hello World!</h1>`; `main.tsx` mounts it into `index.html`'s root element. No routing, state, API calls or backend.

Confirmed: package name `hello-world-ui` (kebab-case, matching `login-page-ui`); one unit test (Jest + React Testing Library) asserting the text. Recommended: keep the package-structure scripts (`dev`, `build`, `lint`, `type-check`, `test`).

Failure paths:
- Compile or type error: `npm run build` / `type-check` fails and nothing is served; fix the source. The text is expected only after successful compile and start (FR-1).
- Missing `#root` element: `main.tsx` should fail visibly (thrown error) rather than silently render nothing.
- Port in use: Vite reports it and picks another port or exits; the user opens the URL it prints.
- JavaScript disabled: the page shows nothing (accepted for a dev smoke test).

## Deployment Boundaries
Browser (client) and local Vite dev server (developer machine) only. There is no backend, no CI and no deployment target (NFR-1, C-4). `npm run build` produces a static `dist/` for local verification only.

## Key Components
| Component | Responsibilities and interfaces | Owned data |
|---|---|---|
| `index.html` at the package root (Vite entry; deviates from the standard's `public/` placement because Vite resolves the entry from the root) | Provides `#root` and loads `src/main.tsx` (FR-3) | None |
| `src/main.tsx` | Mounts `<App />` into `#root` with `react-dom/client` (FR-1, FR-3) | None |
| `src/App.tsx` | Renders `<h1>Hello World!</h1>` and nothing else visible (FR-1, FR-2, FR-4) | The constant text string |
| Package config (`package.json`, `tsconfig*.json`, `vite.config.ts`, `jest.config.js`, `.eslintrc.json`, `README.md`) | Build, run, lint, test per standard (FR-5, NFR-2) | None |
| `test/components/App.test.tsx` (recommended) | Asserts the rendered container's trimmed `textContent` equals exactly `Hello World!` and that an `h1` has that text; no Vite scaffold content is retained (FR-2, FR-4) | None |

Confirmed scope of the package standard: include the Jest unit test with an 80% coverage threshold; omit Playwright E2E, `DEPLOYMENT.md` and `.env.example`. The README notes the app is local-only with no deployment (C-4).

## Technology Choices
| Choice | Rationale | Status |
|---|---|---|
| React + TypeScript (strict) | Required (NFR-2, `.claude/rules/typescript.md`) | Required |
| Vite | Required (NFR-2); provides `dev` and `build` | Required |
| Jest + React Testing Library | Matches the standard's `jest.config.js` and the `login-page-ui` pattern | Required (confirmed); versions to be chosen at planning |
| Playwright E2E | Listed in the standard; optional here because a unit test already checks the text. Trade-off: extra dependency vs browser-level proof of FR-3 | Omitted (confirmed) |
| ESLint, Prettier | In the standard | Candidate |

Alternative rejected: plain HTML or a console script; contradicts FR-3 and NFR-2.

## Diagrams
Mermaid source (not rendered or validated in this stage).

```mermaid
flowchart LR
  Dev[Developer: npm run dev] --> Vite[Vite dev server]
  Vite -->|serves| HTML[index.html]
  HTML --> Main[main.tsx]
  Main --> App[App.tsx]
  App -->|renders h1| Page["Browser page: Hello World!"]
```

```mermaid
sequenceDiagram
  actor User
  participant Browser
  participant Vite as Vite server
  User->>Vite: npm run dev
  User->>Browser: open printed URL
  Browser->>Vite: GET /
  Vite-->>Browser: index.html + bundled JS
  Browser->>Browser: React mounts App
  Browser-->>User: Hello World!
```

## Data Stores and Integrations
None. No storage, network calls or external integrations.

## Trust Boundaries and Security
The only boundary is the local browser to the local dev server. No user input, authentication, secrets or personal data. The text is a static literal, so no injection surface. Dependencies are the only supply-chain exposure; recommend `npm audit` at implementation (recommendation, not a stated requirement). The dev server should not be exposed beyond localhost (Vite default).

## NFR Coverage
| NFR | Coverage |
|---|---|
| NFR-1 | `npm run dev` yields a visible "Hello World!" in the browser; deployment verification excluded per requirements. No performance targets are set or guaranteed. |
| NFR-2 | React, Vite and TypeScript are the package's stack. |

No requirement is flagged as unsatisfiable. The ticket title's "deployment pipeline" is excluded by C-4.

## Clarified Decisions
- C-1: React UI page. C-2: React + Vite + TypeScript. C-3: new package under `packages/` per the standard. C-4: no CI or deployment config. C-5: visible text exactly "Hello World!" (heading permitted).
- Architecture approval by the user was relayed by the orchestrator for this stage.

## Assumptions
- Package name is `hello-world-ui` (kebab-case, `packages/hello-world-ui/`), confirmed by the user.
- The package is self-contained, with a package-local `jest.config.js` and its own install; the monorepo has no root workspace or root `jest.config.js`.
- A heading element (`<h1>`) is used, allowed by C-5.

## Risks
- Standard items omitted by user decision (Playwright, DEPLOYMENT.md, `.env.example`) must be listed as justified deviations in the README.
- Monorepo has no root workspace (glob-checked); install and test run are unverified until implementation.
- Package-manager and dependency versions are unconfirmed.

## Open Questions
None
