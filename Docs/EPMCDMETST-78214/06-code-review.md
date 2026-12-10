# EPMCDMETST-78214: Code Review

**Review date**: 2026-12-10
**Plan**: [04-impl-plan.md](./04-impl-plan.md) (approved), with [02-architecture.md](./02-architecture.md) and [03-design-review.md](./03-design-review.md)
**Implementation summary**: [05-implementation-summary.md](./05-implementation-summary.md)
**Review mode**: Review only. No code was edited and no packages were installed. No fix was applied. CR-1 was resolved by a user risk-acceptance decision (no code change).
**Changed files** (all untracked, under `packages/hello-claude-web/`):
- `packages/hello-claude-web/package.json`
- `packages/hello-claude-web/package-lock.json`
- `packages/hello-claude-web/tsconfig.json`
- `packages/hello-claude-web/vite.config.ts`
- `packages/hello-claude-web/.eslintrc.json`
- `packages/hello-claude-web/.prettierrc.json`
- `packages/hello-claude-web/.gitignore`
- `packages/hello-claude-web/.env.example`
- `packages/hello-claude-web/README.md`
- `packages/hello-claude-web/index.html`
- `packages/hello-claude-web/src/main.ts`
- `packages/hello-claude-web/src/components/Greeting/Greeting.ts`
- `packages/hello-claude-web/src/components/Greeting/index.ts`
- `packages/hello-claude-web/test/components/Greeting.test.ts`
- `packages/hello-claude-web/test/main.test.ts`

Ignored build outputs (not changed files): `node_modules/`, `dist/`, `coverage/`.

## Overall Assessment

- Findings: Critical 0, High 0, Medium 1 (CR-1, accepted by user), Low 1 (CR-2, skipped). No open findings and no pending decisions.
- The code matches the approved plan and architecture. The greeting text lives in one place, uses `textContent`, and `main.ts` fails loudly if `#greeting` is missing. Tests cover both the module and the host-page wiring. All four gate commands passed on re-run.
- PR-ready: from a code standpoint, yes, pending the user's approval of this stage and the branch-name issue below. CR-1 (dev-dependency advisories; `npm audit` reports 3 critical and 1 high) was accepted by the user as a dev-tooling risk. `npm audit --omit=dev` reports 0, so no shipped code is affected. CR-2 needs no action. The PR stage must settle the branch name (the current branch does not match this ticket).
- Scope check: `git status --short` for `packages/hello-world-ui`, `docsync-cli`, `docsync-core` and `docsync-vscode-extension` is empty, and no root `package.json` exists. The only other changes outside the new package are pre-existing and unrelated to this ticket (`.claude/*`, `Docs/EPMCDMETST-76369` deletions, `Docs/EPMCDMETST-73291`, `Jira Requirements/`, `CLAUDE.md`, `README.md`, `.gitignore`).

## Plan Coverage

| Task | Status | Notes |
|---|---|---|
| T01 | Implemented | Layout matches the plan. No `services/`, `hooks/`, `styles/`, `e2e/` or `DEPLOYMENT.md`. `.gitignore` has the 4 required entries. No root `package.json`. |
| T02 | Implemented | All planned scripts present. No `host` text in `package.json`. No Jest or Playwright dependency. `engines.node` is correct. |
| T03 | Implemented | `strict: true`. `include` is `src` and `test`. `vite.config.ts` uses `vitest/config`, jsdom, v8, 80% thresholds, and no `server.host`. Adds `types: ["vite/client"]` (documented deviation). |
| T04 | Implemented | `package-lock.json` exists and is not ignored (`git check-ignore` returned nothing). `node_modules/` is ignored. |
| T05 | Implemented | `GREETING_TEXT` is defined once. `renderGreeting` sets `textContent`. JSDoc is present. No `any` and no `innerHTML` in `src/`. |
| T06 | Implemented | `index.html` body has only `<h1 id="greeting">` and the module script. `main.ts` throws if the element is absent. Extra `<title>` and meta tags are in `head` (see CR-2). |
| T07 | Implemented | 2 tests: exact text, and a single text node with no child elements. |
| T08 | Implemented | The wiring test loads the real `index.html` via `?raw` (documented deviation from `node:fs`). A missing-element case is included. |
| T09 | Implemented | ESLint has `no-explicit-any` as error. `.env.example` is comment-only. |
| T10 | Implemented | README exists. The summary states commands match the scripts. |
| T11 | Implemented | Re-run during this review: all four commands pass (see Verification). |
| T12 to T17 | Not in scope | Verification-stage tasks, not approved for Stage 5. They are correctly reported as not done. |

## Findings

### CR-1 — Dev dependencies carry critical and high npm advisories

- **Severity**: Medium. It is dev-tooling only, and `npm audit --omit=dev` reports 0. It would be High if the dev server or Vitest UI were exposed to a network.
- **Confidence**: High
- **Location**: `packages/hello-claude-web/package.json` (`devDependencies`: `vite ^5.4.11`, `vitest ^2.1.8`, `@vitest/coverage-v8 ^2.1.8`); resolved versions in `packages/hello-claude-web/package-lock.json`
- **Requirement / task**: NFR-1, DR-6 (T02, T04; the full T15 assessment belongs to Stage 7)
- **Status**: Skipped (risk accepted by user decision, no code change). Resolution: user chose option (a) on 2026-12-10. The risk is to be reassessed in Stage 7 task T15.
- **Evidence**: `npm audit` on 2026-12-10 reported 19 vulnerabilities (15 moderate, 1 high, 3 critical).
  - Critical: `vitest` (arbitrary file read/execute when the Vitest UI server is listening), `@vitest/coverage-v8` (via `test-exclude` and `vitest`), `tinypool` (prototype-pollution to RCE; GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr).
  - High: `vite` (path traversal in optimized-deps `.map` handling; `launch-editor` NTLMv2 hash disclosure on Windows).
  - The suggested `npm audit fix --force` would install `vitest@5.1.2` and `@vitest/coverage-v8@5.1.2`, which are breaking changes. `npm audit` does not list a non-breaking fix.
  - Exposure is limited: the package has no `--host` or `server.host` (checked by grep), and the Vitest UI is not used (`vitest run`, with no `--ui`).
- **Impact**: The risk is to the developer machine while the dev server or test runner is active. Nothing is shipped (`dist/` is 0.90 kB of app JS only).
- **Fix** (user chose (a); (b) and (c) were not selected and nothing was applied):
  - (a) CHOSEN. Accept and record the risk, since there is no network exposure and no Vitest UI. Re-check in T15.
  - (b) Upgrade `vite`, `vitest` and `@vitest/coverage-v8` to patched majors within `packages/hello-claude-web/`, then re-run type-check, lint, test and build. This may need config changes and updates to the plan and architecture version assumptions.
  - (c) Pin or override only the vulnerable transitive packages, if a compatible patched release exists.

### CR-2 — `index.html` head has extras not described in the plan

- **Severity**: Low
- **Confidence**: High
- **Location**: `packages/hello-claude-web/index.html` (`<head>`: `<title>`, meta charset and viewport)
- **Requirement / task**: T06, FR-1
- **Status**: Skipped (no action proposed)
- **Evidence**: The plan describes a "minimal skeleton (`html`, `head`, `body`)". The `<title>` and meta tags are in `head` only, and the body contains just the `h1` and the script. The summary documents this in section 4.
- **Impact**: None for AC 2 ("no surrounding markup" applies to the visible content). The tab title appears in the browser chrome, not on the page.
- **Fix**: None needed. Only if the user reads AC 2 strictly, remove `<title>`. A page without a `<title>` is not recommended.

## Verification

Run in `packages/hello-claude-web/` on 2026-12-10. All commands were read-only or non-mutating, apart from regenerating the ignored `dist/` and `coverage/` outputs.

| Command | Result |
|---|---|
| `npm run type-check` | Pass (exit 0, no output) |
| `npm run lint` | Pass (no problems reported) |
| `npm test` | Pass: 2 files, 4 tests passed, 0 failed. Coverage 100% statements, branches, functions and lines (threshold 80%). |
| `npm run build` | Pass: `dist/index.html` 0.33 kB, one JS asset 0.90 kB, Vite 5.4.21. |
| `npm audit` | Not clean: 19 vulnerabilities (15 moderate, 1 high, 3 critical). See CR-1. |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `git status --short` on other packages | Empty for `hello-world-ui`, `docsync-cli`, `docsync-core` and `docsync-vscode-extension`. |
| Search for `host` in `package.json` and `vite.config.ts` | No matches |
| `git check-ignore` | `node_modules`, `dist` and `coverage` are ignored. `package-lock.json` is not ignored. |

Not run: dev and preview server start and browser display (T12). They are Stage 7 tasks and need a running server.

## Decision Log

### Agreed
- Review only. No fixes are applied at this stage.
- The accepted NFR-2 layout deviations (no `DEPLOYMENT.md`, e2e, `services/` and so on) are not defects.
- CR-1: user chose option (a) on 2026-12-10. The dev-tooling audit risk (19 vulnerabilities, dev-only; `npm audit --omit=dev` = 0) is accepted with no code change, and will be reassessed in Stage 7 task T15.

### Pending
- None.

## Remaining Risks and Follow-Up

- CR-1 is accepted by the user. T15 in Stage 7 must repeat `npm audit` and reassess the risk for the verification report.
- esbuild's postinstall script was blocked by npm `allowScripts` (reported in the summary). Build and tests still pass. Re-check in Stage 7 after any dependency change.
- Browser display, dev and preview startup, and the layout checklist (T12 to T17) remain unproven until Stage 7.
- Nothing is committed. The implementation is on branch `feature/EPMCDMETST-76369-hello-world-ui`, which does not match this ticket (EPMCDMETST-78214). Risk for the PR stage: the PR must not be opened from a branch named for a different ticket. The PR stage must settle the branch name, base and commits with explicit user approval.
