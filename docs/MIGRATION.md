# Migration assessment: Lovable web prototype → Expo native app

Source: `design-reference/lovable-prototype/` (frozen). Assessed 2026-11-25.

## What the prototype is

A TanStack Start + Tailwind v4 + shadcn/Radix web app, about 4k lines. All data lives in
one persisted zustand store (`src/lib/cartora/store.ts`). Every total and chart is derived
from pure selectors in `src/lib/cartora/analytics.ts`. OCR and the assistant are
deterministic local mocks. 3 tests (vitest), all passing.

### Screens

| Prototype route | Purpose | Native target (Expo Router) |
|---|---|---|
| `Onboarding` (component) | Intro + demo sign-in | `app/(auth)/…` |
| `/` | Home dashboard | `app/(tabs)/index.tsx` |
| `/receipts`, `/receipts/$id` | Library with filters, detail | `(tabs)/receipts`, `receipts/[id]` |
| `/scan` | Camera → processing → review (simulated) | `scanner/` modal |
| `/analytics` | Trends, merchant/category/product breakdowns | `(tabs)/analytics` |
| `/merchants/$id`, `/products/$id`, `/categories/$name` | Detail pages | stack screens |
| `/lists`, `/lists/$id` | Shopping lists | `(tabs)/lists`, `lists/[id]` |
| `/assistant` | Rule-based chat with structured `blocks` | `(tabs)/assistant` |
| `/settings`, `Budgets` | Settings, budgets | stack screens |

## Reuse

**Portable, plain TypeScript with no DOM:**
- `types.ts`: domain model, including the `Block` union. `Block` becomes the basis of the
  assistant's structured response contract.
- `analytics.ts`: period ranges, date presets, spend by merchant/category/product,
  product stats, restock suggestions.
- `format.ts`, `seed.ts`.
- `mock-ocr.ts`, `mock-ai.ts`: kept as fallbacks behind their module boundaries.
- `store.ts` logic: the action logic ports. Persistence changes from localStorage to
  device storage.

**Web-only, rebuilt natively:**
- `src/components/ui/*` (45 shadcn/Radix files): none port.
- TanStack Router/Start (`router.tsx`, `server.ts`, `start.ts`, `routeTree.gen.ts`) →
  Expo Router.
- recharts → Victory Native (or alternative, verified at the charts step).
- `motion` → Reanimated. sonner (toasts), vaul (drawers) → native equivalents.
- `lucide-react` → `lucide-react-native`.
- `window` / `document` / `matchMedia` in `AppShell` → `useColorScheme`, safe-area APIs.
- `styles.css`: React Native has no CSS variables, `oklch()` colors, or
  `backdrop-filter`. Tokens are converted to hex (verified against the oklch source).
  The glass finish maps to a native blur or glass effect.

## Prototype issues to fix in the port, not copy

| Issue | Where | Fix |
|---|---|---|
| Money stored and summed as floats | `analytics.ts` `round2(qty * unitPrice)` | **Fixed on mobile** (`lib/domain`, integer minor units). Backend: `NUMERIC`/`Decimal` |
| Currencies summed together | `sumSpend` | **Fixed on mobile**: every query takes a currency |
| Typical purchase interval is a mean | `productStats` | **Fixed on mobile**: mean and median; restock uses median |
| Seed shuffle uses `sort(() => r() - 0.5)` | `seed.ts` | **Fixed**: Fisher–Yates, engine-independent |
| Merchant match is exact normalized name only | `store.ts` `saveReceipt` | Aliases, locations, fuzzy match with confidence (week 4) |
| Hardcoded product IDs for dairy detection | `mock-ai.ts` `isDairy` | Acceptable in mock; real implementation must use categories/tags |
| Flat, closed category union | `types.ts` | Extensible hierarchical categories (backend) |

## Missing entirely

Real auth, backend, real OCR, pagination, CSV export, offline sync queue, meaningful test
coverage.

## Risks

- Native OCR (Apple Vision / ML Kit) requires an Expo dev build, not Expo Go.
- Victory Native XL depends on Skia: check SDK compatibility and bundle size when adding charts.
- NativeWind compatibility with the current Expo SDK must be verified at the token step.
- Supabase Auth alongside our own Postgres: hosted auth-only vs local Supabase (week 3).
- Python 3.15 is newer than some packages' wheels; plan to pin 3.13 via `uv`.
- Docker is not installed (needed in week 3).

## Decisions

- **Prototype is frozen** at `design-reference/lovable-prototype/`. Lovable is no longer
  in use. Port from it; never edit it.
- **No Git history existed**; the repo was initialized with the prototype as the
  baseline commit.
- **Target stack:** Expo SDK 58 / React Native 0.88 / React 19.3 (per Expo docs,
  2026-11-25). Re-verify when initializing.
- **Package manager for `mobile/`:** npm (bun not installed).
