# EPMCDMETST-78214: Design Review

Reviewed: `01-requirements.md` and `02-architecture.md` (both approved). Repository evidence: `packages/hello-world-ui/` (package.json, tsconfig.json, vite.config.ts, .gitignore), `.claude/rules/package-structure.md`, `.claude/rules/typescript.md`, and a glob confirming `packages/hello-claude-web/` does not exist yet and that there is no root `package.json`.

## Overall Assessment

The design is small, proportionate and traceable. Every component maps to FR-1 to FR-5 and NFR-1/NFR-2, and no component is untraceable. The security posture is sound: the text is a constant written with `textContent`, there is no input or network surface, and the server stays on localhost. The Vitest + jsdom, single `tsconfig.json`, `<h1 id="greeting">` and no-styling choices are user-accepted and are not re-litigated here.

No Critical or High findings. Findings by severity:

| Severity | Count | IDs |
|---|---|---|
| Critical | 0 | none |
| High | 0 | none |
| Medium | 2 | DR-1, DR-2 (both resolved, architecture edited) |
| Low | 4 | DR-3 (resolved), DR-4 (resolved), DR-5, DR-6 (open verification follow-ups) |
| Informational | 1 | DR-7 (open verification follow-up) |

PENDING-1 to PENDING-3 were answered by the user on 2026-12-10 and are recorded under Agreed. No Critical or High findings and no pending decisions remain, so the stage is `awaiting_approval`.

Open verification (nothing was run in this stage; no performance targets exist):
- `npm install`, `npm run build`, `npm run type-check`, `npm run lint`, `npm test` and `npm run dev` / `npm run preview` have not been run, because the package does not exist yet. They belong to implementation and verification.
- A manual browser check that `Hello Claude!` is displayed (AC 3) is still to be done.
- `git diff --stat -- packages/hello-world-ui` must be empty (AC 6).

## Requirement Coverage

| Requirement ID | Covered by | Covered / Partially covered / Not covered |
|---|---|---|
| FR-1 | `Greeting` module (`GREETING_TEXT`, `renderGreeting`), `<h1 id="greeting">` with `textContent`; unit test (see DR-5 for the wording tension) | Covered |
| FR-2 | `index.html`, `src/main.ts`, `Greeting` module; `test/main.test.ts` jsdom wiring test plus manual run (DR-2 resolved) | Covered |
| FR-3 | Single new package `packages/hello-claude-web/` | Covered |
| FR-4 | Deployment Boundaries (no imports, no shared config); no verification step named (see DR-7) | Covered |
| FR-5 | Vite `dev` and `preview` scripts; Vite user-confirmed (DR-4) | Covered |
| NFR-1 | `build` = `tsc && vite build`, dev-server start, jsdom unit and wiring tests; `defineConfig` from `vitest/config` (DR-3 resolved) | Covered |
| NFR-2 | Layout per standard with user-accepted, justified deviations (Q3 to Q6); `vitest run --coverage` with 80% threshold replaces Jest, a deliberate deviation (DR-1 resolved). Covered with documented deviations, which the user has accepted | Covered |

## Findings

### DR-1 — Coverage threshold and Jest rule not addressed by the Vitest deviation
- **Severity**: Medium
- **Confidence**: High
- **Status**: Resolved during this review (PENDING-2 option (a) agreed by the user; architecture text applied in "Technology Choices" and "NFR Coverage"). The coverage figure itself is unproven until `npm test` runs.
- **Evidence**: Architecture sections "Key Components" (NFR-2 deviation table) and "NFR Coverage" list `jest.config.js` as the only test-runner deviation. `.claude/rules/package-structure.md` requires "Jest: >80% coverage threshold" and a `test` script of `jest --coverage`. `.claude/rules/typescript.md` says "Add or update focused Jest tests". `packages/hello-world-ui/package.json` uses `jest --coverage`. Requirement NFR-2, AC 7.
- **Impact**: Choosing Vitest (Q5) also changes the `test` script, the coverage tooling (a dependency such as `@vitest/coverage-v8` is needed) and the coverage threshold location. None of these is stated. Later stages could flag the missing threshold or the Jest rule as a defect, even though Q5 accepted Vitest.
- **Recommendation**: Record in the architecture that (a) the `test` script is `vitest run --coverage` with an 80% threshold set in `vite.config.ts`, and (b) the `typescript.md` Jest wording and the standard's Jest threshold are deliberately met with Vitest equivalents. See Proposed Architecture Text below.

### DR-2 — Host page wiring is untested; FR-2 relies on a manual check
- **Severity**: Medium
- **Confidence**: Medium
- **Status**: Resolved during this review (PENDING-3 option (a) agreed by the user; `test/main.test.ts` row added to "Key Components"). The test is not yet written or run.
- **Evidence**: Architecture "Key Components" (tests cover only `Greeting`: exact text, no child elements, missing-element error) and the NFR-2 deviation table (Playwright omitted, "manual local run"). "Recommendation" failure table: a missing `#greeting` makes `main.ts` throw at runtime. Requirements FR-2, AC 3, NFR-1.
- **Impact**: A typo in the `id` in `index.html` or a broken script path would pass `tsc`, `vite build` and the unit tests, yet the page would show nothing. NFR-1 ("compiled and started" gate) and AC 3 would be checked only by hand.
- **Recommendation**: Add one jsdom test that loads `index.html` content into `document.body`, imports `main.ts`, and asserts `#greeting.textContent === 'Hello Claude!'`. This keeps Playwright out and closes the gap. Otherwise, record the manual browser check as a required item in the verification report.

### DR-3 — Vitest config typing and test globals not specified
- **Severity**: Low
- **Confidence**: Medium
- **Status**: Resolved during this review (user approved the text; `defineConfig` from `vitest/config` recorded in "Technology Choices"). Compile behavior of `tsc` with the test key is unverified until the build runs.
- **Evidence**: Architecture "Technology Choices" (Vitest configured through `vite.config.ts`; single `tsconfig.json`; `build` is `tsc && vite build`). Repository precedent: `hello-world-ui/tsconfig.json` has `include: ["src","test"]` and `types: ["jest", ...]`; its `vite.config.ts` imports `defineConfig` from `vite`. Requirement NFR-1.
- **Impact**: Question for the implementer: will a `test` key in the config compile if `defineConfig` comes from `vite` rather than `vitest/config`? Also, if tests use globals (`describe`, `it`), `tsconfig.json` needs `types: ["vitest/globals"]`, or tests must import from `vitest`. A wrong choice could make `tsc` (part of `build`) fail.
- **Recommendation**: Specify in the implementation plan: import `defineConfig` from `vitest/config`, set `test.environment: 'jsdom'`, and use explicit `vitest` imports or the `vitest/globals` types entry. Keep `vite.config.ts` out of the `tsconfig.json` `include`, as in the reference package.

### DR-4 — Vite, ESLint, Prettier and assumptions A1, A2, A4, A5 are unconfirmed
- **Severity**: Low
- **Confidence**: High
- **Status**: Resolved during this review (PENDING-1 confirmed by the user; architecture status wording updated from Candidate to Accepted)
- **Evidence**: Architecture "Technology Choices" (Vite, ESLint, Prettier marked Candidate) and "Assumptions" (A1, A2, A4, A5 "not yet user-accepted"). Requirement FR-5, NFR-2.
- **Impact**: FR-5 and the standard's `dev`/`build`/`lint`/`format` scripts depend on these tools. The repository precedent (vite ^5.4.11, eslint ^8.57.1, prettier ^3.3.0, typescript ^5.6.3, Node `^18 || >=20`) makes them low-risk, but they are not confirmed.
- **Recommendation**: Ask the user to confirm the candidates and assumptions so later stages treat them as decided.

### DR-5 — FR-1 wording ("no surrounding markup") versus the `<h1>` element
- **Severity**: Low
- **Confidence**: Medium
- **Status**: Open verification follow-up
- **Evidence**: Requirements FR-1 and AC 2 ("no markup around it") versus architecture Clarified Decisions Q2 (single `<h1>`), assumption A6 and the Risks table. Requirement FR-1.
- **Impact**: Q2 resolves the intent, but the approved requirement text was not amended. A later reviewer reading AC 2 literally could raise a defect.
- **Recommendation**: Code review and verification should treat "the text is the sole content of one `<h1>`, with no wrapper, class or inline markup" as the accepted reading of AC 2. If the user prefers, the requirements could note this under Clarifications (a requirements-stage edit, not made here).

### DR-6 — Dev-server exposure and dependency hygiene are stated but not enforced
- **Severity**: Low
- **Confidence**: Medium
- **Status**: Open verification follow-up
- **Evidence**: Architecture "Trust Boundaries and Security" (localhost default, do not pass `--host`, lockfile) and "Failure paths" (port in use). Requirement FR-5, NFR-1.
- **Impact**: Security depends on nobody adding `--host` or `server.host`. Question: are there known advisories for the chosen Vite or esbuild version affecting the dev server? That is unverified here. Vite may also move to another port silently, which can confuse a user who expects the default.
- **Recommendation**: In the plan, keep `dev` and `preview` scripts free of host flags, commit `package-lock.json`, and run `npm audit` during verification, recording the actual output. Consider `strictPort` only if a fixed port matters (not required).

### DR-7 — No workspace root, and FR-4 has no named check
- **Severity**: Informational
- **Confidence**: High
- **Status**: Open verification follow-up
- **Evidence**: `.claude/rules/typescript.md` refers to "npm workspaces under `packages/*`", but a glob finds no root `package.json`; `packages/hello-world-ui` has its own `package-lock.json` and `node_modules`. Architecture "Deployment Boundaries" (own `package.json` and `node_modules`). Requirements FR-3, FR-4, AC 6.
- **Impact**: The standalone-package design is consistent with the repository as it is. FR-4 has no explicit check, so the design does not say how "unchanged" will be shown.
- **Recommendation**: Implementation must not create a root `package.json`. Verification should record an empty `git diff --stat -- packages/hello-world-ui` and the new package's `.gitignore` (`node_modules/`, `dist/`, `coverage/`, `*.tsbuildinfo`, as in the reference).

## Decision Log

### Agreed
Confirmed by the user in this session (2026-12-10):
- PENDING-1 (DR-4): Vite, ESLint, Prettier and assumptions A1, A2, A4, A5 are confirmed.
- PENDING-2 (DR-1), option (a): Vitest coverage, 80% threshold, `vitest run --coverage`, `@vitest/coverage-v8`; the `typescript.md` Jest wording is recorded as a deliberate deviation.
- PENDING-3 (DR-2), option (a): add a jsdom wiring test, `test/main.test.ts`.
- DR-3: `defineConfig` from `vitest/config` (user approved the proposed text).

Carried from the approved architecture (Clarified Decisions; approval 2026-12-11T00:45:00Z):
- Q1: plain HTML and vanilla TypeScript, not React.
- Q2: single `<h1>` holding only the text.
- Q3: `DEPLOYMENT.md`, Playwright e2e and empty `services/` and `hooks/` omitted.
- Q4: no styling, no SCSS.
- Q5: Vitest + jsdom.
- Q6: single `tsconfig.json`.

### Rejected
- React and Testing Library (Q1, user).
- Jest as the test runner (Q5, user).
- `tsconfig.app.json` (Q6, user).
- SCSS and `sass` (Q4, user).

### Pending
None. PENDING-1, PENDING-2 and PENDING-3 are resolved and moved to Agreed.

## Architecture Changes

Edits applied to `02-architecture.md` after the user approved the proposed text (2026-12-10):

1. "Key Components": new row for `test/main.test.ts` (jsdom wiring test; PENDING-3 (a)).
2. "Technology Choices": paragraph stating `vitest run --coverage`, 80% threshold in `vite.config.ts`, `@vitest/coverage-v8`, Jest wording deviation (PENDING-2 (a)); paragraph stating `defineConfig` from `vitest/config` (DR-3).
3. "NFR Coverage", NFR-1 row: same coverage sentence appended.
4. Consistency edits to remove stale candidate wording, per the user's instruction (PENDING-1): Vite and ESLint + Prettier rows changed from "Candidate" to "Accepted (design review)"; the sentence after the table now lists Vite, ESLint and Prettier as user-accepted; the "Assumptions" lead-in changed from "Not yet user-accepted:" to "User-accepted (design review, PENDING-1) except where noted:".

Not changed: the Target layout tree and the "Greeting.test.ts" row do not list `test/main.test.ts` in the tree. This is a small layout gap for the planner to cover.

## Remaining Risks and Follow-Up

- Implementation plan should include: package directory creation (T01 per the standard), DR-3 typing details, `test/main.test.ts` (add it to the layout), `@vitest/coverage-v8` and the 80% threshold, no host flags, committed lockfile, no root `package.json`.
- Verification must run and record real output for build, type-check, lint, test, `npm audit`, and a dev/preview start, plus the manual browser check and the empty `hello-world-ui` diff.
- Coverage figures and the greeting display are not proven by this review; nothing has been built or run.
- Treat the NFR-2 deviations (Q3 to Q6) as accepted exceptions in later checklist comparisons.
