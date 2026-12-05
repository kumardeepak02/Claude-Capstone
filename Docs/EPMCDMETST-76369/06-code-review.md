# EPMCDMETST-76369: Code Review

**Review date**: 2026-12-04
**Plan**: [04-impl-plan.md](./04-impl-plan.md) (T01-T14, approved)
**Implementation summary**: [05-implementation-summary.md](./05-implementation-summary.md)
**Changed files** (new, untracked; `git status` shows `packages/` as untracked):
`packages/hello-world-ui/package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.app.json`, `vite.config.ts`, `index.html`, `jest.config.cjs`, `.eslintrc.json`, `.prettierrc.json`, `.gitignore`, `README.md`, `src/App.tsx`, `src/main.tsx`, `src/test/setupTests.ts`, `test/components/App.test.tsx` (plus git-ignored `node_modules/`, `dist/`, `coverage/`). Other modified/untracked paths in `git status` (`.claude/`, `CLAUDE.md`, `Docs/`, etc.) are outside this ticket's package scope.

## Overall Assessment
- Findings: Critical 0, High 0, Medium 0, Low 4 (CR-1 and CR-3 Fixed; CR-2 Skipped, closed by user; CR-4 user-accepted), Informational 1 (CR-5, user-deferred).
- PR-ready: Yes for code correctness against FR-1..FR-5 and NFR-1..NFR-2. No blocking findings or pending decisions; DR-7 (Mermaid) remains open by user decision.
- The implementation is minimal and correct: one `<h1>Hello World!</h1>`, no scaffold remnants, typed, no `any`.

## Plan Coverage
| Task | Status | Notes |
|---|---|---|
| T01 | Implemented | Structure present; no `src/e2e`, no `public/`; empty standard folders (untracked by git). |
| T02 | Implemented | `package.json` scripts, `engines.node`, React 18 / Vite 5 / TS 5 / Jest 29 / RTL 14; no Playwright (see CR-3 on engines). |
| T03 | Implemented | `strict: true` (tsconfig.json:14); `tsconfig.app.json` present but unused (CR-2). |
| T04 | Implemented | `index.html` at root with `#root` and module script (index.html:9-10); `vite.config.ts` with React plugin. |
| T05 | Implemented | `src/App.tsx:3` single h1/literal; `src/main.tsx:6-8` throws if `#root` missing. |
| T06 | Implemented | Package-local `jest.config.cjs` (accepted deviation), 80% threshold (lines 11-13); see CR-1. |
| T07 | Implemented | `test/components/App.test.tsx:7,12` trimmed textContent and h1 assertions; negative check recorded in summary. |
| T08 | Implemented | `.eslintrc.json` (no-explicit-any error), `.prettierrc.json`, `.gitignore`. |
| T09 | Implemented | Install and audit recorded; audit risk accepted by user (CR-4). |
| T10 | Implemented | Dev/build evidence recorded (headless DOM dump, accepted deviation). Not re-run in this review (dev starts a server). |
| T11 | Implemented | Re-verified in this review (see Verification). |
| T12 | Implemented | README commands match `package.json` scripts; deviations listed. |
| T13 | Partial (Deferred) | Skipped by user decision; DR-7 open (CR-5). |
| T14 | Implemented | Checklist present; Mermaid evidence absent because T13 deferred. |

## Findings

### CR-1 — Unintended regex escape in ts-jest transform pattern
- **Severity**: Low
- **Confidence**: High
- **Location**: `packages/hello-world-ui/jest.config.cjs:7` (`transform` key)
- **Requirement / task**: T06 (Jest configuration)
- **Status**: Fixed (2026-12-04, user-approved)
- **Evidence**: The key was the JS string `'^.+\.tsx?$'`. In a normal string `\.` is just `.`, so the regex is `^.+.tsx?$` (unescaped dot). Tests still pass.
- **Impact**: Slightly over-broad match (for example a file named `fooXtsx` would match). No functional effect today; a latent clarity/correctness issue.
- **Fix** (applied): key changed to `'^.+\\.tsx?$'` at `jest.config.cjs:7`. Re-run: type-check, lint and `npm test` pass (see Verification).

### CR-2 — `tsconfig.app.json` is unused
- **Severity**: Low
- **Confidence**: High
- **Location**: `packages/hello-world-ui/tsconfig.app.json:1-7`; `tsconfig.json:18`
- **Requirement / task**: T03
- **Status**: Skipped (closed by user decision, 2026-12-04: leave as is)
- **Evidence**: No script or config references `tsconfig.app.json`; `type-check` and `build` use `tsconfig.json` (includes `src` and `test`, `types: ["jest", "@testing-library/jest-dom"]`). Already noted as deviation 4 in the summary. Its `types: ["vite/client"]` is never exercised.
- **Impact**: Dead config that could drift; the standard's checklist requires the file, so removal is not recommended.
- **Fix**: None (user accepted; file retained for the package standard checklist).

### CR-3 — `engines.node >=18.0.0` admits Node versions Vite 5 does not support
- **Severity**: Low
- **Confidence**: Medium
- **Location**: `packages/hello-world-ui/package.json:7-9`; `README.md:7`
- **Requirement / task**: T02 (DR-5 Node range)
- **Status**: Fixed (2026-12-04, user-approved)
- **Evidence**: The README itself states Vite 5 requires `^18 || >=20`; `>=18.0.0` also admitted 19.x. Verified only on Node v24.19.0.
- **Impact**: Node 19 would be an unsupported combination; negligible for a local-only app.
- **Fix** (applied): `engines.node` set to `"^18.0.0 || >=20.0.0"` in `package.json:8`; `README.md:7` aligned to the same range.

### CR-4 — npm audit: 1 high (vite 5.4.21), 7 moderate in dev dependencies
- **Severity**: Low (user-accepted; local-only dev tool)
- **Confidence**: High
- **Location**: `packages/hello-world-ui/package.json:41` (`vite`), `:30-31` (`@typescript-eslint`)
- **Requirement / task**: T09, NFR-2
- **Status**: Skipped (accepted by user, 2026-12-04)
- **Evidence**: `npm audit` re-run: "8 vulnerabilities (7 moderate, 1 high)"; `npm audit --omit=dev`: "found 0 vulnerabilities". Fixes need breaking upgrades. README documents the accepted risk.
- **Impact**: Dev-server advisories only; no production dependency affected.
- **Fix**: None (accepted). Revisit if the app is exposed or deployed.

### CR-5 — Mermaid diagrams unvalidated (DR-7 open)
- **Severity**: Informational
- **Confidence**: High
- **Location**: `Docs/EPMCDMETST-76369/02-architecture.md` (diagrams); plan task T13
- **Requirement / task**: T13, DR-7
- **Status**: Skipped (deferred by user decision)
- **Evidence**: Implementation summary Sections 1 and 5: T13 skipped, no download approved.
- **Impact**: Documentation confidence only; no requirement at risk.
- **Fix**: None now; render in a Mermaid-capable viewer when convenient.

## Verification
Run in `packages/hello-world-ui/` (no install). Results below are after the CR-1/CR-3 fixes (re-run 2026-12-04).
| Command | Result |
|---|---|
| `npm run type-check` | Pass (exit 0, no errors) |
| `npm run lint` | Pass (no output) |
| `npm test` | Pass: 1 suite, 2/2 tests; coverage 100/100/100/100 vs 80% threshold |
| `npm audit` (earlier run; no dependency changes) | 8 vulnerabilities: 7 moderate, 1 high, 0 critical (accepted, CR-4) |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `npm run build`, `npm run dev` | Not run in this review (dev starts a server; build output taken from the implementation summary T10) |
| Source inspection | Single `Hello World!` literal in `src/App.tsx:3`; no `any`; no scaffold content; no `../../` in configs |

## Decision Log
### Agreed
- 2026-12-04, user: apply CR-1 and CR-3 fixes (done); leave CR-2 as is (closed).
- 2026-12-04, user: accept npm audit risk (dev deps only), T13 Mermaid deferred (DR-7 open), deviations (jest.config.cjs, main.tsx excluded from coverage, headless DOM dump).
### Pending
- None open for code findings. DR-7 (Mermaid) remains deferred by user.

## Remaining Risks and Follow-Up
- DR-7 Mermaid validation open.
- Dev-dependency advisories (CR-4) if the app is ever exposed or deployed.
- Empty standard folders are not tracked by git and will not exist on a fresh clone (documented in README).
- Build and dev-server behavior rely on the implementer's recorded evidence; the verification stage should re-run them.
