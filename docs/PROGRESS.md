# Progress

_Last updated: 2026-11-25_

## Current position

- **Week:** 1
- **Phase:** Setup
- **Mode:** Assisted implementation
- **Next task:** Task 2 — migrate design tokens and fonts (NativeWind setup, token
  conversion from `styles.css`, Bricolage Grotesque + Instrument Sans)

## Completed

| Feature | Commit | Verified by |
|---|---|---|
| Repository initialized; prototype imported to `design-reference/lovable-prototype/` | `40d5de3` | Prototype tests 3/3 passing from new location |
| Migration assessment, roadmap, progress docs | `834ff7c` | — |
| Expo project initialized in `mobile/` (SDK 58, RN 0.88.1, React 19.3, `tabs` template trimmed to five placeholder tabs) | (this commit) | `npm run typecheck` and `npm run lint` clean; bundled and ran in Expo Go on iOS Simulator (iPhone 18 Pro) in light and dark mode |

## In progress

None.

## Real vs simulated

| Area | State |
|---|---|
| Native app | Navigation skeleton only: five tabs with placeholder screens, template colors |
| Backend | Not started |
| Web prototype | Complete, frozen; OCR, assistant, and data are simulated |

## Known issues and technical debt

- Prototype lint fails: 687 Prettier formatting errors and 11 warnings. These came with
  the Lovable code. Left as is because the prototype is frozen.
- Prototype logic issues to fix during the port: see `docs/MIGRATION.md`.
- `mobile/`: `npm audit` reports 3 moderate advisories in a transitive `minimatch`
  dependency of the Expo toolchain (dev tooling, not shipped in the app). Not
  force-fixed; recheck on the next Expo patch update.
- `mobile/constants/Colors.ts` and `components/Themed.tsx` are template placeholders,
  replaced by Cartora tokens in Task 2.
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
