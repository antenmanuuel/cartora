# Progress

_Last updated: 2026-11-27_

## Current position

- **Week:** 1
- **Phase:** Setup
- **Mode:** Assisted implementation
- **Next task:** Task 6 — Receipts tab: receipt library with search, date/merchant
  filters and sorting, plus the receipt detail screen (makes receipt rows tappable)
- **Open exercise:** add a Settings stack screen (see session notes in Task 1)

## Completed

| Feature | Commit | Verified by |
|---|---|---|
| Repository initialized; prototype imported to `design-reference/lovable-prototype/` | `40d5de3` | Prototype tests 3/3 passing from new location |
| Migration assessment, roadmap, progress docs | `834ff7c` | — |
| Expo project initialized in `mobile/` (SDK 58, RN 0.88.1, React 19.3, `tabs` template trimmed to five placeholder tabs) | `1952fa2` | `npm run typecheck` and `npm run lint` clean; bundled and ran in Expo Go on iOS Simulator (iPhone 18 Pro) in light and dark mode |
| Design tokens: 33 colors × light/dark generated from the prototype's OKLCH CSS (`npm run generate:colors`) | `ce03db2` | Generated hex matches the hex annotations in `styles.css` (two values differ by 1/255 from rounding); simulator light + dark |
| Fonts: Bricolage Grotesque (display) + Instrument Sans (body), 7 weights, splash held until loaded | `ce811c4` | Simulator screenshots show both typefaces in titles, body, tab labels |
| NativeWind 4.2.7 (Tailwind 3.4) with token classes switched via CSS variables | `ea58d1f`, `58163d1` | Simulator: classes, font roles, `bg-primary/10` opacity modifier, light/dark switching all render |
| Jest 30 + jest-expo + React Native Testing Library 14; `initials` ported with Unicode and store-number fix | `c53e369` | `npm test` |
| UI primitives: PressableScale, Card, List, Row, Section (Lucide icons) | `50d8a3f` | Tests; simulator render in light + dark |
| Comment cleanup across mobile code | `ff989c9` | Tests, typecheck, lint |
| UI primitives: MerchantAvatar, Chip, Stat, Progress, SimBadge | `2763a96` | Tests (thresholds, color stability, a11y); simulator render in light + dark |
| Screen layout (wordmark/back header, large title, safe areas); tabs use it; template `Themed.tsx` removed | `ef3b4df` | 29 tests passing; simulator light + dark |
| Domain types with integer minor units; `formatMoney` per currency; `lineTotal` | `cac8c72` | Unit tests (USD/EUR/JPY/KWD digits, fractional qty, refunds) |
| Analytics: totals, date presets, trend, merchant/category/product breakdowns, restock, all scoped to one currency; median interval added | `a965c79` | Unit tests, including exact reconciliation of every breakdown |
| Demo seed: 171 receipts (168 USD, 3 EUR, 2 refunds), 60 products, 14 merchants over six months | `4c5948f` | Determinism, integer amounts, referential integrity, reconciliation in USD and EUR; 75 tests total |
| Demo data store (Zustand, in memory) + `budgetStatus`, `periodChange`, `receiptsIn` | `41db1b3` | Unit tests |
| Home: header with "Demo data" label, greeting, spending summary (week/month, change vs previous, receipt/merchant counts) | `724da44` | Component tests; simulator light + dark; Hermes formats `$1,085.89` correctly |
| Home: quick actions, monthly budget card, recent receipts | `d8ae9e5` | Tests; simulator: budget spend equals summary month spend |
| Home: restock suggestions (labelled as estimates), usuals carousel ("last paid"), Ask Cartora prompts | `b3d866c` | 87 tests passing; simulator light + dark |

## In progress

None.

## Real vs simulated

| Area | State |
|---|---|
| Native app | Home is real and driven by the demo seed; Receipts, Analytics, Lists, Assistant tabs are still placeholders |
| Backend | Not started |
| Web prototype | Complete, frozen; OCR, assistant, and data are simulated |

## Known issues and technical debt

- Prototype lint fails: 687 Prettier formatting errors and 11 warnings. These came with
  the Lovable code. Left as is because the prototype is frozen.
- Prototype logic issues to fix during the port: see `docs/MIGRATION.md`.
- `mobile/`: `npm audit` reports 3 moderate advisories in a transitive `minimatch`
  dependency of the Expo toolchain (dev tooling, not shipped in the app). Not
  force-fixed; recheck on the next Expo patch update.
- `docs/design-handoff.md` in the prototype is stale in places (dark muted-foreground,
  chart palette). `styles.css` is the source of truth; colors are generated from it.
- Metro logs "ImageBackground is deprecated" in Expo Go. Not from our code
  (no usages); likely a dependency or Expo Go. Recheck in a dev build.
- npm 11 blocked the install script of `fsevents` (optional macOS watcher, ships
  prebuilt). Left blocked intentionally.
- Home omits, until their features exist: the trend sparkline (needs a chart library),
  the Scan quick action, "add to list" on restock rows, the bell and profile buttons,
  and tapping a receipt row to open it.
- Restock ranking (ported from the prototype) surfaces items long overdue, e.g. 45 days
  since a "every 11 days" purchase, which more likely means the user stopped buying it.
  Revisit with documented scoring in week 5.
- Demo data is in memory; nothing persists across launches yet.
- Cards and the header are opaque; the prototype's frosted-glass blur and floating tab
  bar are not ported yet.
- npm also blocks `@parcel/watcher`'s install script (optional, ships prebuilt). Left
  blocked.
- `lucide-react-native` is pinned to an exact version at least a day old (it publishes
  daily); bump deliberately.

## Environment

| Tool | State |
|---|---|
| Node 26.10, npm 11.19, Git 2.55, Xcode 27.2 + iOS simulators | Ready |
| Python 3.15.2 | Installed; plan to pin 3.13 via `uv` for backend (week 3) |
| Docker | **Not installed** — needed by week 3 |
| bun, CocoaPods, Watchman | Not installed; not needed yet |

## Architectural decisions

- Monorepo: `design-reference/` (frozen prototype), `mobile/`, `backend/`, `docs/`;
  further folders are added only when their work begins.
- Money uses integer cents on mobile and `NUMERIC`/`Decimal` on the backend.
- Single-line Conventional Commit messages, no AI attribution.
- Colors are generated, never hand-copied: `styles.css` → `theme/colors.ts` (app code)
  and `theme/colors.json` (Tailwind config). Light/dark switching happens once at the
  root via NativeWind `vars()`, so components use a single class (`bg-background`).
- NativeWind 4 (stable, Tailwind 3) chosen over NativeWind 5 (release candidate) and
  Uniwind. Revisit when v5 is stable.
- Jest uses a chained resolver (`mobile/jest/resolver.js`): Reanimated's, then
  jest-expo's. `lucide-react-native` is mapped to its CommonJS build in tests only.
- `PressableScale` animates a wrapping `Animated.View`; NativeWind `className` did not
  apply reliably to Reanimated's animated `Pressable`.
- Code comments are kept to short "why" notes; explanations live in docs.
- Money is integer minor units (`MinorUnits`) everywhere in `mobile/lib/domain`. Every
  aggregate takes a `currency` and ignores other currencies; there is no cross-currency
  total. Line totals round once per line.
- Categories stay a flat list on mobile; the hierarchy is a backend concern (week 3).
- The demo seed shuffles with Fisher–Yates so it's identical under Node (tests) and
  Hermes (device).
- Fonts are selected by role (`font-display`, `font-sans-semibold`), not `fontWeight`,
  because each weight is a separate font family in React Native.
