# Cartora — working notes for Claude Code

This repo is a **working prototype**, not a greenfield project. Most screens already
exist and work end to end. Your job is to extend it in small, reviewable steps — never
rewrite it wholesale.

## How to work here

1. Read `AGENTS.md` first (project conventions, and a block on what Lovable manages).
2. Read `docs/design-handoff.md` (design system) and `docs/claude-code-build-plan.md`
   (the ordered build steps).
3. Do **one step at a time**, from the plan or from the user's prompt. Stop after each
   step, report what changed, and wait for the next prompt.
4. Never restructure `src/lib/cartora/store.ts`, the route tree, or `src/styles.css`
   tokens as a side effect of a small change.
5. After every step: `bun run test`, `bun run lint`, and check the app still loads.

## Non-negotiables

- **Honest labels stay.** OCR, the assistant, and the sample data are simulated. Keep
  the words "Simulated", "prototype", and "Demo mode" visible near those features.
  Do not reword them to sound like shipped capabilities.
- **Color only from tokens.** Every color comes from the semantic tokens in
  `src/styles.css`. No hardcoded hex or one-off color utilities in components.
- **Tap targets ≥ 44px**, or the whole row is the target. Full-height layouts use
  `min-h-dvh`, not `min-h-screen`.
- **Numbers must reconcile.** All totals and charts come from the pure selectors in
  `src/lib/cartora/analytics.ts`. Do not compute a second total somewhere else.
- **Merchants and products resolve by normalized name** on save. Never hardcode lists
  of merchants or products into UI code.
- **Mocks stay swappable.** `src/lib/cartora/mock-ocr.ts` and `mock-ai.ts` sit behind
  their own module boundaries so a real service can replace them without touching UI.
  When you wire a real service, keep that boundary and leave the mock as a fallback.

## Local setup

```sh
bun install     # or npm install
bun run dev     # http://localhost:8080
bun run test    # vitest
bun run lint    # eslint
```

`README.md` has the same commands with npm.

## What is real vs. simulated

| Area | State |
|---|---|
| Screens, navigation, data model, analytics, budgets, lists | Real, working |
| Receipt scanning (camera + extraction) | Simulated — `mock-ocr.ts` |
| Assistant answers | Rule-based mock — `mock-ai.ts` |
| Sign-in and sample data | Local demo account, seeded data — `seed.ts` |
| Persistence | Browser storage (zustand persist), no server database |
