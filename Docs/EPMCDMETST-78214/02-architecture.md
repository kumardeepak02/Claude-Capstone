# EPMCDMETST-78214: As a new user testing the system setup, I want the application to display the text "Hello Claude!", So that I can verify that the development environment and deployment pipeline are working correctly

## Scope and Traceability

Source: [01-requirements.md](./01-requirements.md) (approved). Required behavior comes from the requirements; everything marked Recommendation, Candidate or Assumption is a design proposal that awaits approval. User answers to the architecture questions (Q1-Q6) are recorded under Clarified Decisions.

| Requirement | Summary | Addressed by |
|---|---|---|
| FR-1 | Display the exact text `Hello Claude!` with no surrounding markup | `Greeting` module (`GREETING_TEXT`, `renderGreeting`), single `<h1>` element holding only the text (Q2) |
| FR-2 | Web UI shows the text | `index.html` host page, `src/main.ts`, `Greeting` module |
| FR-3 | New package `packages/hello-claude-web/` | Whole design (single new package) |
| FR-4 | `hello-world-ui` unchanged | Deployment Boundaries (no cross-package imports, no shared config edits) |
| FR-5 | Runs locally | Vite dev server (`npm run dev`) and preview server (`npm run preview`) |
| NFR-1 | Must compile and start before text is shown | `npm run build` (`tsc && vite build`) gates; dev server start; unit test |
| NFR-2 | Follow `.claude/rules/package-structure.md` | Key Components file layout, with the justified deviations listed there |

Out of scope (per requirements): CI/CD, deployment artifacts, console output, HTTP-endpoint output, any change to `hello-world-ui`.

## Recommendation

Recommendation (user-chosen stack per Q1; tooling versions are candidates): build `hello-claude-web` as a small, client-only page using plain HTML and vanilla TypeScript, bundled and served locally by Vite (`vanilla-ts` style setup). There is no UI framework, no styling and no backend.

- `index.html` contains one element, `<h1 id="greeting"></h1>`, inside the minimum document skeleton the browser requires, plus the script entry `/src/main.ts`. The `<h1>` holds only the greeting text and no child markup (FR-1, Q2).
- `src/main.ts` finds `#greeting` and calls `renderGreeting(element)`, which sets `element.textContent = GREETING_TEXT` (`'Hello Claude!'`). `textContent` writes a plain text node, so no markup is created.
- The text lives in one exported constant so tests assert the exact string.
- No backend, routing, state, network calls, persistence or CSS.

Failure paths:

| Failure | Behavior |
|---|---|
| TypeScript or build error | `npm run build` exits non-zero; nothing is served from `dist/` (NFR-1) |
| Dev server fails to start (for example port in use or missing dependencies) | Vite prints the error and exits non-zero, or selects another port and prints it; the user installs dependencies with `npm install` or frees the port |
| `#greeting` missing in the host page | `main.ts` throws a clear error rather than failing silently |
| JavaScript disabled or bundle fails to load | Page shows blank (the `<h1>` is empty); accepted for a local verification app, and it keeps the text single-sourced (see Risks) |

## Deployment Boundaries

- Single new package directory: `packages/hello-claude-web/`. It has its own `package.json`, `node_modules`, configs and tests (FR-3).
- No imports from, edits to, or shared config with `packages/hello-world-ui/` (FR-4). Any config is written fresh, not referenced.
- Runtime: the developer's local machine only, via Vite dev server or `vite preview` of the local `dist/` build (FR-5). No containers, CI/CD or hosting (out of scope).
- Browser-only runtime; no server-side component.

## Key Components

| Component | Responsibilities and interfaces | Owned data |
|---|---|---|
| `index.html` (package root) | Host page with a single `<h1 id="greeting">` and script entry `/src/main.ts` (FR-1, FR-2) | None |
| `src/main.ts` | Entry point; locates `#greeting`, calls `renderGreeting`; throws if the element is missing (FR-2, NFR-1) | None |
| `src/components/Greeting/Greeting.ts` (+ `index.ts`) | Exports `GREETING_TEXT` (`Hello Claude!`) and `renderGreeting(el: HTMLElement): void`, which writes the text as a plain text node (FR-1, FR-2, NFR-2) | The greeting string |
| `test/components/Greeting.test.ts` (+ optional `src/test/` setup) | Unit tests in a jsdom environment: exact text, no child elements, missing-element error (verifies FR-1, FR-2, NFR-1) | Test fixtures |
| `test/main.test.ts` | Adds a wiring test: loads the `index.html` body into jsdom, runs `main.ts`, and asserts `#greeting` contains exactly `Hello Claude!` (verifies FR-2, NFR-1) | Test fixtures |
| Package config: `package.json`, `tsconfig.json`, `vite.config.ts`, test-runner config, `.eslintrc.json`, `.prettierrc.json`, `.gitignore`, `.env.example`, `README.md` | Build, lint, type-check, test and local run scripts (FR-5, NFR-1, NFR-2) | Config only |

Target layout (NFR-2, per [package-structure.md](../../.claude/rules/package-structure.md)):

```
packages/hello-claude-web/
  index.html
  package.json  tsconfig.json  vite.config.ts  <test-runner config>
  .eslintrc.json  .prettierrc.json  .gitignore  .env.example  README.md
  src/{main.ts, components/Greeting/{Greeting.ts,index.ts}}
  test/components/Greeting.test.ts
```

Justified NFR-2 deviations (user-decided, Q3 to Q6). Each omitted item has no purpose in a local-only, single-element page:

| Omitted standard item | Justification |
|---|---|
| `DEPLOYMENT.md` | Deployment artifacts are out of scope (requirements OQ-3) |
| Playwright `e2e/` and `playwright.config.ts` | Heavy new dependency and browser downloads for one static string; covered by a jsdom unit test and a manual local run (FR-5) |
| Empty `services/` and `hooks/` folders | No business logic or state; creating empty folders adds noise |
| `styles/`, `.module.scss`, `sass` | No styling required (Q4) |
| React-specific items (`App.tsx`, `.tsx` components) | Stack is vanilla TypeScript (Q1) |
| `jest.config.js` | Test runner is Vitest + jsdom, configured through `vite.config.ts` (Q5); Jest is not used |
| `tsconfig.app.json` | A single `tsconfig.json` suffices for one small app (Q6) |

## Technology Choices

| Choice | Status | Rationale | Trade-offs and alternatives |
|---|---|---|---|
| Plain HTML + vanilla TypeScript (strict) | Decided (Q1) | No framework dependency; TypeScript matches repo rules in `.claude/rules/typescript.md` | React (as in `hello-world-ui`) was rejected by the user as unnecessary |
| Vite (vanilla-ts setup) | Accepted (design review) | Lightest way to compile TS and serve locally with `dev`, `build`, `preview` scripts matching the standard (FR-5); one dev dependency set (`vite`, `typescript`) | `tsc` alone plus a static file server is lighter still but needs an extra server tool for FR-5 and bundling for the browser |
| Vitest + jsdom | Accepted (Q5) | Reuses `vite.config.ts` and TS transform, so no `ts-jest` or Babel setup; fewest packages | The standard names Jest; Jest 29 + `ts-jest` + `jest-environment-jsdom` would conform fully but adds more packages and config. Omitting `jest.config.js` is a justified NFR-2 deviation |
| Single `tsconfig.json` | Accepted (Q6) | One small app needs one TypeScript config | `tsconfig.app.json` omitted as a justified NFR-2 deviation |
| ESLint + Prettier | Accepted (design review) | Standard requires lint and format scripts | None significant |
| SCSS / `sass` | Dropped (Q4) | No styling | n/a |
| React, Testing Library | Dropped (Q1) | Not needed for one DOM node; tests use plain DOM queries | n/a |

Versions would follow those already used in `packages/hello-world-ui/package.json` where the same tool is used (reference only). Vitest + jsdom, the single `tsconfig.json`, Vite, ESLint and Prettier are user-accepted.

Test script is `vitest run --coverage` with an 80% threshold configured in `vite.config.ts` (`@vitest/coverage-v8`). The standard's Jest coverage threshold and the `typescript.md` reference to Jest are met with Vitest equivalents; this is a deliberate deviation and part of the Q5 deviation.

`vite.config.ts` imports `defineConfig` from `vitest/config`; tests import from `vitest` (or `tsconfig.json` lists `vitest/globals`).

## Diagrams

Mermaid source below; not rendered or validated in this run.

```mermaid
flowchart LR
  Dev[Developer] -->|npm run dev / preview| Vite[Vite local server]
  Vite -->|serves| HTML["index.html (h1#greeting)"]
  HTML --> Main[main.ts]
  Main -->|renderGreeting| Greeting[Greeting module]
  Const[GREETING_TEXT] --> Greeting
  Greeting -->|"textContent = Hello Claude!"| Browser[Browser page]
```

```mermaid
sequenceDiagram
  actor U as User
  participant S as Vite (local)
  participant B as Browser
  U->>S: npm run build (tsc && vite build)
  alt build fails
    S-->>U: non-zero exit, error output
  else build succeeds
    U->>S: npm run dev or npm run preview
    U->>B: open printed local URL
    B->>S: GET /
    S-->>B: index.html + bundle
    B->>B: main.ts calls renderGreeting on h1#greeting
    B-->>U: displays "Hello Claude!"
  end
```

## Data Stores and Integrations

- Data stores: none.
- External integrations: none at runtime. Build-time only: npm registry for dependency installation.
- Configuration: `.env.example` is included for standard conformance; no variables are required by the design (assumption A4).

## Trust Boundaries and Security

- No user input, authentication, network calls, cookies, or stored data. The only boundary is browser to local Vite server on the developer's machine.
- The text is a constant written via `textContent` (never parsed as HTML); `innerHTML` is not used.
- The dev server keeps Vite's default of binding to localhost; do not pass `--host`.
- Supply chain: dependencies come from npm; versions pinned via lockfile once installed. The dependency set is small (Vite, TypeScript, test runner, ESLint, Prettier and their plugins).
- No secrets are used or stored.

## NFR Coverage

| NFR ID | Coverage |
|---|---|
| NFR-1 | `build` script runs `tsc && vite build`, which fails on type or bundle errors; dev/preview start is verified by the test-verifier stage. A jsdom unit test also fails if the greeting is not rendered. Test script is `vitest run --coverage` with an 80% threshold configured in `vite.config.ts` (`@vitest/coverage-v8`). The standard's Jest coverage threshold and the `typescript.md` reference to Jest are met with Vitest equivalents; this is part of the Q5 deviation. |
| NFR-2 | Layout follows the standard for the files that are present (`src/`, `test/`, standard scripts, lint/format/TS config, `README.md`, `.env.example`). Deviations from the standard are listed and justified under Key Components: `DEPLOYMENT.md`, Playwright e2e, empty `services/` and `hooks/`, styles, React-specific files, `jest.config.js` (Vitest used instead), `tsconfig.app.json`. This is a user-accepted, justified deviation (Q3 to Q6). Checks against the standard's validation checklist must record these items as deliberate exceptions, not defects. |

No performance, availability or scalability NFRs exist, so none are claimed. No requirement was found that the design cannot satisfy; NFR-2 is satisfied with the documented deviations rather than in full.

## Clarified Decisions

Carried from requirements (user-accepted): Web UI (OQ-1); exact text, no markup (OQ-2); local run only, no CI/CD (OQ-3); new independent package, `hello-world-ui` untouched, follow package-structure standard (OQ-4); package name `hello-claude-web` (OQ-5).

Architecture-stage decisions (user-accepted):

- Q1: Stack is plain HTML / vanilla TypeScript, not React. Lightest consistent build/test tooling is chosen by the architect (Vite vanilla-ts setup remains a candidate; the jsdom test runner is decided in Q5). Affects FR-1, FR-2, FR-5, Technology Choices.
- Q2: The text renders in a single element (`<h1>`) with no other markup. Affects FR-1, Recommendation, Key Components.
- Q3: `DEPLOYMENT.md`, Playwright e2e, and empty `services/` and `hooks/` folders are omitted; recorded as a justified NFR-2 deviation. Affects NFR-2, Key Components, NFR Coverage.
- Q4: No styling; SCSS and `sass` are dropped. Affects Technology Choices, Key Components.
- Q5: Test runner is Vitest + jsdom (not Jest). `jest.config.js` is omitted; recorded as a justified NFR-2 deviation. Affects NFR-2, Technology Choices, Key Components, NFR Coverage.
- Q6: `tsconfig.app.json` is omitted; a single `tsconfig.json` is used; recorded as part of the NFR-2 deviation. Affects NFR-2, Technology Choices, Key Components.

## Assumptions

User-accepted (design review, PENDING-1) except where noted:

- A1: Vite (vanilla-ts setup) is acceptable as the build/dev server, as the lightest option that serves FR-5.
- A2: Local run means dev server and/or `vite preview`; port is Vite's default.
- A3: Resolved; Vitest + jsdom was accepted by the user as Q5 (see Clarified Decisions).
- A4: No environment variables are needed; `.env.example` is present but empty or commented.
- A5: Node `^18.0.0 || >=20.0.0`, as in `hello-world-ui` (reference only).
- A6: The `<h1>` plus the minimum HTML document skeleton (`html`, `head`, `body`) satisfies "no other markup", since the browser requires the skeleton; no wrapper, class or inline markup is added around the text.

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Reviewer reads "no surrounding markup" as forbidding even the `<h1>` | Test or review disagreement | Q2 explicitly allows a single element; test asserts the element has exactly one text node and no child elements |
| Partial NFR-2 conformance | Review finding | Deviations are user-decided (Q3, Q4) and documented here; later stages treat them as accepted |
| Vitest instead of the standard's Jest | Additional NFR-2 deviation (`jest.config.js` omitted) | User-accepted (Q5) and documented; later stages treat it as accepted |
| Installing dependencies requires network/npm registry | Local run blocked offline | Document in README |
| Blank page if JS fails | Text not shown | Acceptable for local verification app |

## Open Questions

None.
