# EPMCDMETST-78214: Implementation Plan

**Status**: Awaiting approval (proposal until approved)
**Plan date**: 2026-12-10
**Architecture source**: [02-architecture.md](./02-architecture.md) (approved 2026-12-11T00:45:00Z)
**Review source**: [03-design-review.md](./03-design-review.md) (approved 2026-12-11T01:00:00Z; no Critical or High findings open)
**Requirements**: [01-requirements.md](./01-requirements.md) (FR-1 to FR-5, NFR-1, NFR-2)

## Planning Basis

- Single new standalone package `packages/hello-claude-web/`: plain HTML + vanilla TypeScript, Vite (vanilla-ts setup), Vitest + jsdom, ESLint, Prettier, single `tsconfig.json`. No React, styling, backend or CI/CD.
- Layout follows `.claude/rules/package-structure.md` with the user-accepted NFR-2 deviations (Q3 to Q6): no `DEPLOYMENT.md`, Playwright `e2e/`, `playwright.config.ts`, `services/`, `hooks/`, `styles/`, `.module.scss`, `App.tsx`, `jest.config.js` or `tsconfig.app.json`. These are accepted exceptions, not defects.
- The architecture's Target layout tree omits `test/main.test.ts`; this plan adds it (design review DR-2). The final layout is in T01.
- Design review follow-ups are carried as tasks: DR-1 (Vitest coverage, 80%) in T03/T11, DR-2 in T08, DR-3 in T03, DR-5/DR-6/DR-7 as verification-stage tasks (T13 to T17).
- T01 to T11 are implementation-stage tasks. T12 to T17 are verification-stage (Stage 7) tasks, listed here so they are planned and traceable. They are not satisfied by this plan; they need real command output.
- Dependency versions follow `packages/hello-world-ui/package.json` where the same tool is used (reference only; no imports or shared config, FR-4). Exact versions are fixed by the implementer at install time and recorded in the lockfile.
- No root `package.json` is created (DR-7).

## Assumptions

- A-P1: Node `^18.0.0 || >=20.0.0` and npm are available locally, and the npm registry is reachable for `npm install` (architecture A5 and Risks).
- A-P2: Architecture assumptions A1, A2, A4, A5, A6 are user-accepted (design review PENDING-1) and apply unchanged.
- A-P3: Stage 5 will run only after the user approves named task IDs and code scope. Selection guidance is under Ordered Tasks.

## Ordered Tasks

Order below is topological: every task appears after all of its prerequisites. Priority meaning: P0 = required for the app to build and show the text; P1 = required for acceptance evidence and the standard's checks; P2 = documentation and hygiene follow-ups; P3 = not used. Priority never overrides dependency order.

Selection aid (for implementation approval, code scope is `packages/hello-claude-web/**` only; the only files outside that folder that stage work may touch are `Docs/EPMCDMETST-78214/05-implementation-summary.md` and `pipeline-state.json`):

| Group | Tasks | Stage |
|---|---|---|
| Scaffold and config | T01, T02, T03, T04, T09 | Implementation |
| App code | T05, T06 | Implementation |
| Tests | T07, T08 | Implementation |
| Docs and local gate | T10, T11 | Implementation |
| Verification items | T12 to T17 | Verification (Stage 7) |

Suggested approval wording: "Approve T01 to T11 within `packages/hello-claude-web/`." T12 to T17 are not part of that approval.

Final target layout (created across T01 to T10):

```
packages/hello-claude-web/
  index.html
  package.json  package-lock.json  tsconfig.json  vite.config.ts
  .eslintrc.json  .prettierrc.json  .gitignore  .env.example  README.md
  src/
    main.ts
    components/Greeting/{Greeting.ts, index.ts}
    test/            (only if a setup file is needed; otherwise omitted)
  test/
    main.test.ts
    components/Greeting.test.ts
```

### EPMCDMETST-78214-T01 — Create package directory structure and .gitignore

**Priority**: P0 — every other implementation task writes into this layout.
**Scope**: Create `packages/hello-claude-web/` with `src/components/Greeting/`, `test/components/`; add `.gitignore` containing `node_modules/`, `dist/`, `coverage/`, `*.tsbuildinfo` (as in the reference package). Do not create `services/`, `hooks/`, `styles/`, `e2e/`, `DEPLOYMENT.md` or a root `package.json`. Create `src/test/` only if a later task needs a setup file.
**Requirements**: FR-3, NFR-2 (DR-7)
**Prerequisites**: None
**Deliverable**: Directory tree and `.gitignore` under `packages/hello-claude-web/`.
**Acceptance / verification**:
- Directory listing shows exactly the folders above and none of the omitted ones.
- `.gitignore` contains the four entries.
- No `package.json` exists at the repository root.

### EPMCDMETST-78214-T02 — Write package.json with standard scripts

**Priority**: P0 — scripts and dependencies are required to build, run and test.
**Scope**: Create `package.json` (name `hello-claude-web`, `private`, `engines.node` `^18.0.0 || >=20.0.0`). Scripts: `dev` = `vite`, `build` = `tsc && vite build`, `preview` = `vite preview`, `lint` = `eslint src test --ext .ts`, `type-check` = `tsc --noEmit`, `test` = `vitest run --coverage`, `test:watch` = `vitest`, `format` = `prettier --write` over `src` and `test` TypeScript files. No `e2e` script (Playwright omitted, Q3). No `--host` flag or host option in any script. Dev dependencies: `vite`, `typescript`, `vitest`, `@vitest/coverage-v8`, `jsdom`, `eslint` and its TypeScript plugin/parser, `prettier`.
**Requirements**: FR-5, NFR-1, NFR-2 (DR-1, DR-6)
**Prerequisites**: T01
**Deliverable**: `packages/hello-claude-web/package.json`.
**Acceptance / verification**:
- File parses as valid JSON and lists all scripts named above.
- `grep`-style search for `--host` and `host` in `package.json` finds nothing.
- No Jest or Playwright dependency is present.

### EPMCDMETST-78214-T03 — Write tsconfig.json and vite.config.ts

**Priority**: P0 — `build` (`tsc && vite build`) and tests depend on these configs.
**Scope**: Single `tsconfig.json` with strict mode and no `any` allowance; `include` covers `src` and `test` only (`vite.config.ts` excluded, as in the reference); tests use explicit `vitest` imports or `types: ["vitest/globals"]` (DR-3). `vite.config.ts` imports `defineConfig` from `vitest/config`, sets `test.environment: 'jsdom'`, and sets coverage provider `v8` with an 80% threshold (lines, functions, branches, statements). Do not set `server.host`. Do not reference `hello-world-ui` configs.
**Requirements**: NFR-1, NFR-2, FR-5 (DR-1, DR-3, DR-6)
**Prerequisites**: T01
**Deliverable**: `tsconfig.json`, `vite.config.ts`.
**Acceptance / verification**:
- `vite.config.ts` imports from `vitest/config`, names environment `jsdom` and the 80% thresholds, and contains no `host` setting.
- `tsconfig.json` has `strict: true` and does not include `vite.config.ts`.
- Full `tsc --noEmit` compile is confirmed in T11, once the sources exist.

### EPMCDMETST-78214-T04 — Install dependencies and generate lockfile

**Priority**: P0 — nothing can be built or tested without installed dependencies; lockfile is a DR-6 requirement.
**Scope**: Run `npm install` inside `packages/hello-claude-web/` only, producing `node_modules/` (ignored) and `package-lock.json` (kept for commit). Record the installed Vite, Vitest and TypeScript versions.
**Requirements**: NFR-1, FR-5 (DR-6)
**Prerequisites**: T02
**Deliverable**: `package-lock.json` and installed dependencies.
**Acceptance / verification**:
- `package-lock.json` exists in the package folder and is not git-ignored.
- `npm ls --depth=0` in the package shows the declared dependencies without errors.
- `git status` shows no `node_modules/` as untracked.

### EPMCDMETST-78214-T05 — Implement Greeting module

**Priority**: P0 — it is the single source of the displayed text.
**Scope**: `src/components/Greeting/Greeting.ts` exporting `GREETING_TEXT = 'Hello Claude!'` and `renderGreeting(el: HTMLElement): void` that sets `el.textContent = GREETING_TEXT` (no `innerHTML`). `index.ts` re-exports both. Typed exports, JSDoc on public functions, no `any`.
**Requirements**: FR-1, FR-2, NFR-2
**Prerequisites**: T01
**Deliverable**: `Greeting.ts`, `index.ts`.
**Acceptance / verification**:
- Source search finds `Hello Claude!` in exactly one place in `src/`.
- Source search finds no `innerHTML`.
- Compile check is part of T11.

### EPMCDMETST-78214-T06 — Implement host page and entry point

**Priority**: P0 — this is what puts the text in the Web UI.
**Scope**: `index.html` at the package root: minimal skeleton (`html`, `head`, `body`), one `<h1 id="greeting"></h1>` with no class, wrapper or inline markup, and `<script type="module" src="/src/main.ts">`. `src/main.ts` finds `#greeting`, throws a clear `Error` if absent, and calls `renderGreeting`. No CSS, routing, network or state.
**Requirements**: FR-1, FR-2, NFR-1
**Prerequisites**: T05
**Deliverable**: `index.html`, `src/main.ts`.
**Acceptance / verification**:
- `index.html` contains exactly one element inside `body` besides the script tag, with `id="greeting"` and no text content.
- `main.ts` throws when the element is missing (confirmed by T08).
- The displayed result is confirmed in T08 (jsdom) and T12 (browser).

### EPMCDMETST-78214-T07 — Unit tests for Greeting

**Priority**: P1 — evidence for FR-1 and the 80% coverage threshold.
**Scope**: `test/components/Greeting.test.ts` (imports from `vitest`): `GREETING_TEXT` equals `Hello Claude!` exactly; after `renderGreeting`, the element's `textContent` equals the string and it has zero child elements and exactly one text node.
**Requirements**: FR-1, NFR-1 (DR-1, DR-5)
**Prerequisites**: T03, T04, T05
**Deliverable**: `test/components/Greeting.test.ts`.
**Acceptance / verification**:
- `npx vitest run` passes these tests.
- Changing `GREETING_TEXT` (for example to `Hello Claude`) makes at least one test fail.

### EPMCDMETST-78214-T08 — Wiring test for host page and main.ts

**Priority**: P1 — closes DR-2 (markup typos would otherwise pass build and unit tests).
**Scope**: `test/main.test.ts`: load the body of `index.html` into jsdom, import `src/main.ts`, assert `#greeting.textContent === 'Hello Claude!'` with no child elements; add a case where the element is missing and `main.ts` throws.
**Requirements**: FR-2, NFR-1 (DR-2)
**Prerequisites**: T03, T04, T06
**Deliverable**: `test/main.test.ts`.
**Acceptance / verification**:
- `npx vitest run` passes both cases.
- Renaming the `id` in `index.html` makes the wiring test fail.

### EPMCDMETST-78214-T09 — Lint, format and env configuration

**Priority**: P1 — the standard requires lint and format scripts to work (NFR-2); not needed for the page to run.
**Scope**: `.eslintrc.json` (TypeScript parser and plugin, `no-explicit-any` as error), `.prettierrc.json`, `.env.example` (empty or comment-only; no variables, A4).
**Requirements**: NFR-2
**Prerequisites**: T01
**Deliverable**: `.eslintrc.json`, `.prettierrc.json`, `.env.example`.
**Acceptance / verification**:
- Files exist and parse (JSON files are valid JSON).
- `.env.example` contains no secrets or variable assignments.
- The lint run itself is checked in T11.

### EPMCDMETST-78214-T10 — Package README

**Priority**: P2 — documentation required by the standard; it carries the risk notes from the architecture.
**Scope**: `README.md` covering purpose, prerequisites (Node, npm registry access for `npm install`), commands (`npm install`, `dev`, `build`, `preview`, `lint`, `type-check`, `test`, `format`), expected result (`Hello Claude!` displayed), the "do not pass `--host`" note, and a list of the accepted NFR-2 deviations.
**Requirements**: NFR-2, FR-5
**Prerequisites**: T02
**Deliverable**: `README.md`.
**Acceptance / verification**:
- Every command in the README matches a script in `package.json`.
- README lists the deviations from the architecture's table.

### EPMCDMETST-78214-T11 — Run local quality gate and record results

**Priority**: P0 — implementation is not done without real command output (NFR-1).
**Scope**: In `packages/hello-claude-web/` run `npm run type-check`, `npm run lint`, `npm test`, `npm run build`; fix failures within the package only. Record command, exit code, test pass/fail counts and coverage percentages in `05-implementation-summary.md`.
**Requirements**: NFR-1, NFR-2, FR-1, FR-2 (DR-1, DR-3)
**Prerequisites**: T07, T08, T09, T10
**Deliverable**: Passing gate and recorded output in `Docs/EPMCDMETST-78214/05-implementation-summary.md`.
**Acceptance / verification**:
- All four commands exit 0, with output cited in the summary.
- Coverage meets the 80% threshold (the run fails otherwise).
- `dist/` is produced and not tracked by git.

### EPMCDMETST-78214-T12 — Verify dev and preview start and browser display (verification stage)

**Priority**: P1 — the only check that proves the page is shown to a user (AC 1 to 4).
**Scope**: Start `npm run dev` and `npm run preview` locally, open the printed localhost URL, and confirm the page shows `Hello Claude!` in the browser; record the URL, port and what was seen.
**Requirements**: FR-1, FR-2, FR-5, NFR-1
**Prerequisites**: T11
**Deliverable**: Evidence in `07-verification-report.md`.
**Acceptance / verification**:
- Both servers start without errors; printed output is cited.
- The page shows exactly `Hello Claude!` with no extra visible content.
- Servers are stopped afterwards.

### EPMCDMETST-78214-T13 — Verify lockfile and no host flags (verification stage, DR-6)

**Priority**: P1 — enforces the stated localhost-only boundary.
**Scope**: Confirm `package-lock.json` is present and tracked or staged for commit, and that `package.json` scripts and `vite.config.ts` contain no `--host` or `server.host`. Record the printed dev-server URL host (localhost).
**Requirements**: FR-5, NFR-1 (DR-6)
**Prerequisites**: T11
**Deliverable**: Evidence in `07-verification-report.md`.
**Acceptance / verification**:
- Search output shows no `--host` or `host` setting in scripts or Vite config.
- `git ls-files` or `git status` shows `package-lock.json` is not ignored.

### EPMCDMETST-78214-T14 — Verify hello-world-ui untouched and no root package.json (verification stage, DR-7)

**Priority**: P1 — the only evidence for FR-4 and AC 6.
**Scope**: Run `git diff --stat -- packages/hello-world-ui` and `git status --short -- packages/hello-world-ui`; confirm both are empty. Confirm no root `package.json` exists and the new package's `.gitignore` has `node_modules/`, `dist/`, `coverage/`, `*.tsbuildinfo`.
**Requirements**: FR-3, FR-4
**Prerequisites**: T11
**Deliverable**: Evidence in `07-verification-report.md`.
**Acceptance / verification**:
- Both git commands print nothing.
- No `package.json` at the repository root.
- `.gitignore` entries present.

### EPMCDMETST-78214-T15 — Run npm audit (verification stage, DR-6)

**Priority**: P2 — dependency hygiene; findings may need user decisions rather than blocking.
**Scope**: Run `npm audit` in `packages/hello-claude-web/` and record actual output, including any advisories on Vite or esbuild that affect the dev server. Report findings without auto-fixing.
**Requirements**: NFR-1 (DR-6)
**Prerequisites**: T11
**Deliverable**: Evidence in `07-verification-report.md`.
**Acceptance / verification**:
- Raw summary (vulnerability counts by severity) is cited.
- Each High or Critical advisory is listed with a recommended action for user decision.

### EPMCDMETST-78214-T16 — Confirm accepted reading of AC 2 (verification stage, DR-5)

**Priority**: P2 — prevents a false defect on "no surrounding markup".
**Scope**: Check that the text is the sole content of one `<h1 id="greeting">` with no wrapper, class or inline markup, and record that this is the accepted reading (Q2, A6). Cite the passing tests from T07 and T08.
**Requirements**: FR-1
**Prerequisites**: T11
**Deliverable**: Entry in `07-verification-report.md`.
**Acceptance / verification**:
- `index.html` and the rendered DOM (from the wiring test) match the description.
- The report states the reading explicitly and links to Q2.

### EPMCDMETST-78214-T17 — Check layout against standard with accepted deviations (verification stage)

**Priority**: P2 — closes AC 7.
**Scope**: Compare the package to the standard's validation checklist; mark each omitted item as a documented deviation (Q3 to Q6), not a defect, and flag any unlisted gap.
**Requirements**: NFR-2, FR-3
**Prerequisites**: T11
**Deliverable**: Checklist table in `07-verification-report.md`.
**Acceptance / verification**:
- Every checklist line is marked present, accepted deviation, or gap.
- Zero unlisted gaps, or each gap is reported for a decision.

## Dependency Summary

Critical path: T01 -> T02 -> T04 -> T07 -> T11 -> T12 (T08 and T07 both gate T11; T06 -> T08 runs in parallel with T07).

Direct prerequisites:

| Task | Prerequisites |
|---|---|
| T01 | None |
| T02 | T01 |
| T03 | T01 |
| T04 | T02 |
| T05 | T01 |
| T06 | T05 |
| T07 | T03, T04, T05 |
| T08 | T03, T04, T06 |
| T09 | T01 |
| T10 | T02 |
| T11 | T07, T08, T09, T10 |
| T12 to T17 | T11 each |

Parallel groups (after T01): {T02, T03, T05, T09}; then {T04, T06, T10}; then {T07, T08}; then T11; then {T12, T13, T14, T15, T16, T17}.

Acyclicity: all edges go from a lower-numbered to a higher-numbered task, so no cycle exists.

## Blocked Tasks

None. The only gate is the user's approval of this plan and of the Stage 5 task scope. No PENDING decision or open Critical or High finding exists (design review).

## Verification Approach

- Implementation (T11): real output from `type-check`, `lint`, `test` (with coverage against the 80% threshold) and `build`, summarised in `05-implementation-summary.md` with pass/fail counts.
- Verification stage (T12 to T17): dev and preview start with a manual browser check (AC 1 to 4), lockfile and no host flags and `npm audit` (DR-6), empty `hello-world-ui` diff and no root `package.json` (DR-7, AC 6), accepted-reading note for AC 2 (DR-5), and the layout checklist with accepted deviations (AC 5, AC 7).
- Nothing in this plan is claimed as satisfied. Coverage figures, build results, advisories and the browser display are unproven until those tasks run.

Requirement traceability:

| Requirement | Tasks |
|---|---|
| FR-1 | T05, T06, T07, T08, T11, T12, T16 |
| FR-2 | T05, T06, T08, T11, T12 |
| FR-3 | T01, T14, T17 |
| FR-4 | T14 |
| FR-5 | T02, T03, T04, T10, T12, T13 |
| NFR-1 | T02, T03, T04, T06, T07, T08, T11, T12, T13, T15 |
| NFR-2 | T01, T02, T03, T05, T09, T10, T11, T17 |
