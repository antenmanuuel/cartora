# Cartora — working notes for Claude Code

Monorepo for Cartora, an AI receipt-intelligence and shopping-assistant app. The
developer is learning React Native, Expo, and mobile development while building it;
explain new concepts in terms of Java / Spring Boot / React / SQL where it helps.

## Layout

- `design-reference/lovable-prototype/` — finished web prototype. **Read-only
  reference.** Do not modify it; port from it. Its `docs/design-handoff.md`,
  `src/styles.css` (tokens), and `src/lib/cartora/` (types, analytics, mocks, seed)
  are the main sources for the native app.

## How to work here

1. At session start: check `git status` and `git log`, read this file and
   `docs/PROGRESS.md`, and recommend the next logical feature. `docs/MIGRATION.md`
   lists what to reuse from the prototype and which of its bugs not to copy.
2. One logical feature per session. Explain the plan and wait for approval before
   implementing. Stop when the feature is done.
3. Run the relevant tests, lint, and type checks before proposing a commit. Report
   actual results, including failures.
4. Verify current docs and compatibility before installing any dependency. Do not add
   dependencies that the current feature does not need.

## Git rules

- One commit per feature, with its docs (`PROGRESS.md`, `LEARNING.md`) updated in the
  same commit; no standalone docs commits. Split only a genuinely large or mixed
  feature, into at most 2-3 commits. Aim for 1-3 commits on a working day.
- The project runs over about two months of real sessions; history spreads out because
  the work does. Never fake or backdate commit timestamps.
- Commit messages are a **single line** in Conventional Commits form:
  `type(scope): imperative description`, ideally under 72 characters.
- **No AI attribution** in commits or PRs: no Co-Authored-By trailers, no
  generated-by footers.
- Use the configured Git identity. Never amend, rebase, force push, backdate, or push
  without explicit permission. Stage only files belonging to the current feature.

## Non-negotiables (carried over from the prototype)

- **Honest labels.** Anything simulated (OCR, assistant, sample data) stays visibly
  labelled "Simulated", "prototype", or "Demo mode" until it is real.
- **Color only from tokens.** No hardcoded colors in components.
- **Tap targets ≥ 44pt**, or the whole row is the target.
- **Numbers reconcile.** Totals and charts come from one set of pure analytics
  functions (later: backend SQL). Never compute a second total elsewhere.
- **Money is never a float.** Integer minor units (cents) on mobile, `NUMERIC` /
  `Decimal` on the backend. Never sum across currencies without a conversion strategy.
- **Merchant-agnostic.** Never hardcode merchant or product lists, IDs, or templates.
- **Mocks stay swappable** behind their module boundaries, with the mock kept as a
  fallback when a real service is wired in.
- Never fabricate receipts, prices, totals, analytics, or test results.
- Never commit secrets. AI provider keys never go in the mobile app.
