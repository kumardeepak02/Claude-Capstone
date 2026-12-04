# EPMCDMETST-76369: Design Review

## Overall Assessment
The architecture is a sound, proportionate design for a one-line React page. Every FR and NFR is traced to a component, and no Critical or High finding was identified. The user has now decided the package name and the scope of the package standard, and approved eight architecture edits (four for the decisions, four consistency edits for DR-8) that were applied. No pending decisions remain. The design is ready for the user's approval of this stage, with the open verification items below carried into planning and implementation.

Findings by severity: Critical 0, High 0, Medium 4 (DR-1, DR-2, DR-4 resolved; DR-3 open verification), Low 3 (DR-5 open verification; DR-6, DR-8 resolved), Informational 1 (DR-7).

Open verification (nothing below is proven yet):
- The monorepo has no root `package.json`, workspace config or root `jest.config.js` (checked by glob; see DR-3). Install, build and test behavior of the self-contained package is unverified.
- That Vite serves the React page with `index.html` at the package root is Vite's documented default but has not been run (DR-4).
- Dependency and Node versions are unchosen, so compatibility is unverified (DR-5).
- The 80% coverage threshold is expected to be met trivially but has not been measured (DR-2).
- The Mermaid diagrams have not been rendered (DR-7).
- No test, build or browser run has happened. This is a design stage, so no behavior is proven.

## Requirement Coverage
| Requirement ID | Covered by | Covered/Partially covered/Not covered |
|---|---|---|
| FR-1 | `main.tsx` mounts `App`, which renders the text (Architecture: Key Components) | Covered |
| FR-2 | Single literal in `App.tsx`; unit test asserting trimmed container text equals exactly `Hello World!` (DR-6) | Covered |
| FR-3 | React page served by Vite; `index.html` at the package root (DR-4); not yet run | Covered |
| FR-4 | `App` renders one `<h1>`; unit test asserts container text is exactly `Hello World!` and no scaffold content is retained (DR-6) | Covered |
| FR-5 | `packages/hello-world-ui/` (name confirmed, DR-1); standard's scope decided (DR-2) | Covered |
| NFR-1 | `npm run dev` and a browser; self-contained package install path is unverified (DR-3) | Partially covered |
| NFR-2 | React, Vite, TypeScript strict; versions unchosen (DR-5) | Covered |

## Findings

### DR-1 — Package name is a proposal only
- **Severity**: Medium
- **Confidence**: High
- **Status**: Resolved during this review
- **Evidence**: Architecture "Assumptions" previously said `hello-world-ui` was "not yet user-accepted". Architecture "Scope and Traceability" row FR-5. The existing sibling is `packages/login-page-ui`. Requirement FR-5, C-3.
- **Impact**: Planning and implementation would otherwise hard-code an unconfirmed name.
- **Recommendation**: Decided by the user: `hello-world-ui` (kebab-case, `packages/hello-world-ui/`). The Assumptions bullet in the architecture was updated accordingly.

### DR-2 — Applicability of the standard's optional items is undecided (Playwright, DEPLOYMENT.md, 80% coverage, .env.example)
- **Severity**: Medium
- **Confidence**: High
- **Status**: Resolved during this review
- **Evidence**: Architecture "Key Components" last paragraph previously deferred these to planning. `.claude/rules/package-structure.md` validation checklist lists E2E, DEPLOYMENT.md, `.env.example` and the 80% Jest threshold. Requirements FR-5, C-4, NFR-1.
- **Impact**: Without a decision, a reviewer could not tell a deliberate deviation from an oversight, and DEPLOYMENT.md or `.env.example` could conflict with C-4.
- **Recommendation**: Decided by the user: include the Jest unit test with an 80% coverage threshold; omit Playwright E2E, DEPLOYMENT.md and `.env.example`; the README states the app is local-only with no deployment. The architecture paragraph was replaced. Follow-up: the coverage threshold has not been measured; the implementer should report the real coverage output. The code and verification stages should treat the omitted items as justified deviations from the standard's checklist, not defects.

### DR-3 — Monorepo has no root workspace, and the precedent package is incomplete
- **Severity**: Medium
- **Confidence**: Medium (based on a file glob; not run)
- **Status**: Open verification follow-up
- **Evidence**: A glob at the repo root found no `package.json`, `pnpm-workspace.yaml` or `jest.config.js`. `packages/login-page-ui/package.json` has `"test": "jest --config ../../jest.config.js"`, which points at a root file that does not appear to exist. That package contains only config files, with no `src` components found. `packages/task-search-ui/jest.config.js` is package-local. Requirements NFR-1, NFR-2, AC-6.
- **Impact**: Copying the `login-page-ui` pattern would give a failing `test` script. A new user needs `npm install && npm run dev` to work from inside the package (NFR-1).
- **Recommendation**: Addressed in design: the architecture Assumptions now state the package is self-contained, with a package-local `jest.config.js` and its own install. Still open: the implementer must verify install, `dev`, `build`, `type-check`, `lint` and `test` in a clean checkout and report real output. Do not copy the `../../jest.config.js` path.

### DR-4 — `index.html` location conflicts between the standard and Vite
- **Severity**: Medium
- **Confidence**: High (Vite's documented default, not run here)
- **Status**: Resolved during this review
- **Evidence**: Architecture "Key Components" row 1 previously read "`public/` per repo standard; Vite entry". Vite expects `index.html` at the project root; content in `public/` is copied as-is and not processed as the entry. Requirements FR-3, NFR-2, AC-3.
- **Impact**: With `index.html` in `public/`, `npm run dev` would not serve the React page, failing FR-3 and NFR-1.
- **Recommendation**: Decided by the user: `index.html` at the package root, documented as a deviation from `public/`. The architecture row was updated. The implementer should confirm by running `npm run dev` and `npm run build` and note the deviation in the README.

### DR-5 — Dependency, package-manager and Node versions are unchosen
- **Severity**: Low
- **Confidence**: High
- **Status**: Open verification follow-up
- **Evidence**: Architecture "Technology Choices" says "versions to be chosen at planning"; "Risks" bullet 3. `login-page-ui` uses React ^18.2, Vite ^5, TypeScript ^5.7, Jest 29 and `@testing-library/react` ^14. Requirement NFR-2.
- **Impact**: Mismatched majors, such as RTL 14 with React 19, produce install or test failures. NFR-2 itself names no versions.
- **Recommendation**: Plan the same major versions as `login-page-ui` unless there is a reason to change. Run `npm install` and `npm audit` and record the results. Choose a minimum Node version and record it in the README or `engines` field.

### DR-6 — The FR-4 check may not prove "nothing else visible"
- **Severity**: Low
- **Confidence**: Medium
- **Status**: Resolved during this review
- **Evidence**: Architecture "Key Components", last row previously said the test "asserts the exact visible text". A `getByText` assertion would pass with extra text elsewhere. Requirements FR-2, FR-4, AC-2, AC-4.
- **Impact**: The check could miss leftover Vite scaffold content and fail to catch a violation of FR-4.
- **Recommendation**: Decided by the user and applied: the test asserts the container's trimmed `textContent` equals exactly `Hello World!` and that an `h1` has that text; no scaffold content is retained. The plan should note that the `index.html` `<title>` is not visible page text and may differ. This is a design assertion only; the test has not been written or run.

### DR-7 — Mermaid diagrams are unrendered
- **Severity**: Informational
- **Confidence**: High
- **Status**: Open verification follow-up
- **Evidence**: Architecture "Diagrams" says "not rendered or validated". Requirement FR-3 context only.
- **Impact**: Syntax errors would only affect documentation readability; no requirement is at risk. On reading, both diagrams look valid and consistent with the component table (FR-1, FR-3).
- **Recommendation**: Render them once in a Mermaid-capable viewer before relying on them. Does not block planning.

### DR-8 — Residual architecture text still reads as undecided after the approved edits
- **Severity**: Low
- **Confidence**: High
- **Status**: Resolved during this review
- **Evidence**: Architecture "Recommendation" previously lists the package name and unit test as "Recommendations (not required)"; "Technology Choices" still marks Playwright and Jest as "Candidate"; "Risks" bullets 1 and 2 still say the planning stage decides the minimal set and mention DEPLOYMENT.md; "Risks" bullet 3 says the workspace was not inspected. "Deployment Boundaries" and the FR-5 row are consistent. Requirements FR-5, C-4.
- **Impact**: These lines now contradict the confirmed decisions (DR-1, DR-2, DR-3). A planner could reintroduce Playwright or DEPLOYMENT.md. Only the four user-approved edits were applied, so this was not changed. Does not change any requirement's coverage.
- **Recommendation**: The user approved this text on 2026-12-04 and it was applied to the architecture (see Architecture Changes, edits 5 to 8). Text: (a) "Technology Choices" Playwright row status to "Omitted (confirmed)" and Jest row to "Required (confirmed)"; (b) "Risks" bullets 1 and 2 replaced with "Standard items omitted by user decision (Playwright, DEPLOYMENT.md, `.env.example`) must be listed as justified deviations in the README"; (c) "Risks" bullet 3 amended to "Monorepo has no root workspace (glob-checked); install and test run are unverified until implementation"; (d) "Recommendation" second paragraph amended to say the name and unit test are confirmed. 
## Decision Log

### Agreed
- **Package name** (DR-1): `hello-world-ui` at `packages/hello-world-ui/`. Confirmed by the user, 2026-12-04 (relayed by the orchestrator).
- **Standard scope** (DR-2, DR-4): include the Jest unit test with an 80% coverage threshold; omit Playwright E2E, `DEPLOYMENT.md` and `.env.example`; README notes local-only, no deployment; `index.html` at the package root as a documented deviation from `public/`. Confirmed by the user, 2026-12-04.
- **Architecture edits 1 to 4** (DR-1, DR-2, DR-3, DR-4, DR-6): exact text approved by the user, 2026-12-04, and applied.
- **Architecture edits 5 to 8** (DR-8): text approved by the user, 2026-12-04, and applied.
- **Self-contained package** (DR-3): package-local `jest.config.js` and its own install. Approved by the user as part of edit 3, 2026-12-04.

### Rejected
None.

### Pending
None. PENDING-1 and PENDING-2 were resolved by the user on 2026-12-04.

## Architecture Changes
Applied to `02-architecture.md` on 2026-12-04 after the user approved the exact text:
1. "Key Components" row 1: `index.html` at the package root (Vite entry; deviates from the standard's `public/` placement because Vite resolves the entry from the root).
2. "Key Components" last paragraph: deferral sentence replaced with "Confirmed scope of the package standard: include the Jest unit test with an 80% coverage threshold; omit Playwright E2E, `DEPLOYMENT.md` and `.env.example`. The README notes the app is local-only with no deployment (C-4)."
3. "Assumptions": unaccepted-name bullet replaced with the confirmed name `hello-world-ui`; added "The package is self-contained, with a package-local `jest.config.js` and its own install; the monorepo has no root workspace or root `jest.config.js`."
4. "Key Components" last row: test asserts the rendered container's trimmed `textContent` equals exactly `Hello World!` and that an `h1` has that text; no Vite scaffold content is retained (FR-2, FR-4).

Applied 2026-12-04 after the user approved the DR-8 text (DR-8 resolved):
5. "Technology Choices": Jest + React Testing Library status set to "Required (confirmed); versions to be chosen at planning"; Playwright E2E status set to "Omitted (confirmed)".
6. "Risks" bullets 1 and 2 replaced with "Standard items omitted by user decision (Playwright, DEPLOYMENT.md, `.env.example`) must be listed as justified deviations in the README."
7. "Risks" bullet 3 amended: the monorepo-has-no-root-workspace statement (glob-checked; install and test run unverified until implementation) is now its own bullet, and the package-manager and dependency versions bullet drops its workspace-not-inspected parenthetical.
8. "Recommendation" second paragraph: the package name and the unit test are now stated as "Confirmed"; the scripts remain "Recommended".

## Remaining Risks and Follow-Up
- Verify the self-contained install path (DR-3) and the root `index.html` behavior (DR-4) in the implementation stage with real command output.
- Choose and record versions, run `npm audit` (DR-5), measure coverage against the 80% threshold (DR-2), and render the diagrams (DR-7).
- No performance target exists. None is claimed.
- Planning should include Task T01 (create the directory structure) per the standard, plus a final check against the standard's validation checklist with each deviation (E2E, DEPLOYMENT.md, `.env.example`, `public/index.html`) justified.
