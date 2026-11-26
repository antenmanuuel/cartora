# Cartora

**AI Shopping & Spending Intelligence** — Scan. Understand. Shop smarter.

Cartora turns paper receipts from any merchant into searchable purchase records,
spending analytics, historical price tracking, and AI-generated shopping lists.

## Status

Early development. The native app (Expo / React Native) and backend (FastAPI /
PostgreSQL) have not been started yet.

## Repository layout

| Path | Contents |
|---|---|
| `design-reference/lovable-prototype/` | Finished React web prototype (TanStack Start + Tailwind). Frozen visual and functional reference — not under active development. OCR, assistant, and data are simulated. |
| `docs/` | Migration assessment, roadmap, and progress tracking. |

Additional folders (`mobile/`, `backend/`) are added as their work begins.

## Running the design reference

```sh
cd design-reference/lovable-prototype
npm install --no-package-lock
npm run dev    # http://localhost:8080
npm run test
```
