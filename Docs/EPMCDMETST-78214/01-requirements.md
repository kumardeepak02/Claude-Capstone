# EPMCDMETST-78214: As a new user testing the system setup, I want the application to display the text "Hello Claude!", So that I can verify that the development environment and deployment pipeline are working correctly

## Source

- Ticket file: `Jira Requirements/EPMCDMETST-78214.txt` (found, generated earlier via the `jira-ticket-export` skill from `mcp-atlassian`; it holds the key fields only, not the full custom-field dump).
- Jira status: Open. Priority: Low. Type: Story.

## Functional Requirements

| ID | Requirement | Source |
|---|---|---|
| FR-1 | When the application has compiled and started, and the user runs or accesses it, the application displays the exact text `Hello Claude!` as output, with no surrounding markup. | "the exact text `\"Hello Claude!\"` should be displayed as output"; OQ-2 answer |
| FR-2 | The application is a Web UI and shows the text in the user interface. | "via console, UI, or endpoint response depending on the platform"; OQ-1 answer |
| FR-3 | The application is delivered as a new independent package named `hello-claude-web` under `packages/` (path `packages/hello-claude-web/`). | OQ-4 answer; OQ-5 answer |
| FR-4 | The existing `hello-world-ui` package is left unchanged. | OQ-4 answer |
| FR-5 | The application can be run locally. | OQ-3 answer |

## Non-Functional Requirements

| ID | Requirement | Category | Source |
|---|---|---|---|
| NFR-1 | The application must compile and start successfully before the text is displayed. | Reliability | "Given the application has successfully compiled and started" |
| NFR-2 | The new package follows the directory structure in `.claude/rules/package-structure.md`. | Maintainability | OQ-4 answer |

## Acceptance Criteria

1. Given the application has compiled and started, when the user runs or accesses it, then the text `Hello Claude!` is displayed (verifies FR-1).
2. The displayed text matches `Hello Claude!` exactly, with the same case, spelling and punctuation, and no markup around it (verifies FR-1).
3. The text is rendered in the Web UI (verifies FR-2).
4. The application builds and starts locally without errors before the text is shown (verifies NFR-1, FR-5).
5. The application lives in the new package directory `packages/hello-claude-web/`, separate from other packages (verifies FR-3).
6. No file in `packages/hello-world-ui/` is modified by this ticket's work (verifies FR-4).
7. The new package's layout conforms to `.claude/rules/package-structure.md` (verifies NFR-2).

## Assumptions and Constraints

- Source: The text must be exactly `Hello Claude!`. The ticket's own quotation marks delimit the string and are not part of it.
- Source: The ticket's stated purpose is to verify that the development environment and deployment pipeline work. This is the rationale for the story. The ticket gives no separate pipeline requirement.
- User-accepted: The platform is Web UI (OQ-1).
- User-accepted: Only a locally runnable application is required (OQ-3).

## Out of Scope

- CI/CD pipelines and deployment artifacts (OQ-3 answer).
- Console and HTTP-endpoint output (OQ-1 answer).
- Any change to the `hello-world-ui` package (OQ-4 answer).

## Clarifications

| Question | Answer | Requirement IDs changed |
|---|---|---|
| OQ-1: Which platform and output channel apply? | Web UI. | FR-2 reworded; out-of-scope entry added |
| OQ-2: Exact output, with or without markup or a newline? | Exactly `Hello Claude!` with no markup. | FR-1 reworded; AC 2 updated |
| OQ-3: Is any CI/CD or deployment artifact in scope? | Local runnable app only; no CI/CD or deployment artifacts. | FR-5 added; AC 4 updated; out-of-scope entry added |
| OQ-4: Reuse `hello-world-ui` or build independently? | New independent package under `packages/`, following `.claude/rules/package-structure.md`; leave `hello-world-ui` untouched. | FR-3, FR-4, NFR-2 added; AC 5-7 added |
| OQ-5: What should the new package be named? | `hello-claude-web` (path `packages/hello-claude-web/`). Resolved. | FR-3 and AC 5 now name the package |

## Open Questions

None.
