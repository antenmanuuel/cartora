# Progress

_Last updated: 2026-11-26_

## Current position

- **Week:** 1
- **Phase:** Setup
- **Mode:** Assisted implementation
- **Next task:** Task 3 — core UI primitives (Screen, Card, Row, Chip, Stat,
  MerchantAvatar) ported from the prototype's `components/cartora/ui.tsx`, plus Jest +
  React Native Testing Library for the first logic worth testing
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

## In progress

None.

## Real vs simulated

| Area | State |
|---|---|
| Native app | Five placeholder tabs on Cartora's colors, fonts, and NativeWind; no real screens or data yet |
| Backend | Not started |
| Web prototype | Complete, frozen; OCR, assistant, and data are simulated |

## Known issues and technical debt

- Prototype lint fails: 687 Prettier formatting errors and 11 warnings. These came with
  the Lovable code. Left as is because the prototype is frozen.
- Prototype logic issues to fix during the port: see `docs/MIGRATION.md`.
- `mobile/`: `npm audit` reports 3 moderate advisories in a transitive `minimatch`
  dependency of the Expo toolchain (dev tooling, not shipped in the app). Not
  force-fixed; recheck on the next Expo patch update.
- `components/Themed.tsx` (template) still wraps Text/View for `+not-found.tsx`; remove
  once primitives exist (Task 3).
- `docs/design-handoff.md` in the prototype is stale in places (dark muted-foreground,
  chart palette). `styles.css` is the source of truth; colors are generated from it.
- Metro logs "ImageBackground is deprecated" in Expo Go. Not from our code
  (no usages); likely a dependency or Expo Go. Recheck in a dev build.
- npm 11 blocked the install script of `fsevents` (optional macOS watcher, ships
  prebuilt). Left blocked intentionally.
- No mobile test runner yet (Jest + React Native Testing Library arrive with the
  first component that has logic worth testing).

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
- Fonts are selected by role (`font-display`, `font-sans-semibold`), not `fontWeight`,
  because each weight is a separate font family in React Native.
