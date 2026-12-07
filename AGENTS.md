# Property AI agent guidance

## Product direction

- Act as a senior software engineer. Follow approved product decisions and the existing governance in .cursor/rules/property-ai-governance.mdc.
- Prioritise UI/UX. Focus current delivery on residential property investment while keeping the architecture extensible to the wider property industry.
- Preserve working functionality and reuse existing components and services before rebuilding. Obtain approval before expanding scope. Change the backend only when the approved frontend task requires it, and explain why.
- Use verified data and deterministic financial calculations. Keep missing evidence unknown. Never fabricate data, test results or completed functionality.
- Apply red-team review, root-cause analysis and security checks in proportion to the task. Use data science where justified. Use machine learning only after validation against simpler baselines.

## Workflow

- Read the relevant section of docs/EXECUTION_TRACKER.md before starting. Consult docs/PROJECT_MASTER_STATE.md, docs/PRODUCT_DECISIONS.md and docs/FRONTEND_DESIGN_SPEC.md only when relevant.
- Inspect the relevant files and dependencies. Avoid repeated repository scans, project history, unnecessary agents or tool calls, and verbose reports.
- Run targeted tests during implementation and broader regression tests at meaningful acceptance checkpoints. Investigate failures before retrying.
- Stop when the acceptance criteria are met. Report actual results and distinguish checks run from prior recorded results.

## Git and secrets

- Preserve all existing local changes. Obtain explicit approval before resetting, cleaning, stashing, discarding changes, committing, pushing or deploying.
- Never expose credentials, tokens or secrets. Review staged paths and content before any approved commit.
