# Cartora — React Native Design Handoff

## Color tokens (src/styles.css)
| Token | Light | Dark |
|---|---|---|
| primary (cobalt) | #0047AB | #5A8CF5 |
| accent (coral) | #D63A20 | #FF6B4F |
| accent-bright (coral, fills only) | #FF5A3C | #FF6B4F |
| accent-soft | #FFE9E3 | #2E1613 |
| background | #FBFCFE | #070C18 |
| card | #FFFFFF | #101827 |
| foreground | #0A1020 | #E6EAF4 |
| muted-foreground | #5B6780 | #9AA6BF |
| positive / warning / destructive | #0B7A42 / #A96A06 / #B3261E | #34C77B / #F0B44A / #FF6B57 |
| chart 1-6 | cobalt, coral, teal, navy, green, plum | lifted variants |

## Typography
Bricolage Grotesque for display, figures and section titles; Instrument Sans for UI and body. Hero figures 44–46/600 with tight tracking; screen titles 36/600; section titles 20/600; body 15/400–500; micro labels 10–12 with wide tracking.

## Spacing & radii
8-pt grid (4, 8, 12, 16, 24). Screen padding 20. Hero radius 28, cards 22, tiles 14–18, chips/pills full. Flat divided lists replace card wrappers. Tab bar 67 + safe area.

## iOS 27 material
Full Liquid Glass direction: floating translucent tab bar and toolbars, capsule segmented controls, 24px background diffusion, darker lower edges and bright inset highlights. `glass-panel` and `glass-control` are shared utilities; reduced-transparency and increased-contrast preferences replace glass with opaque surfaces.

## Components
Screen (large title / back nav bar), Card, Section, Row (chevron list row), MerchantAvatar (initials, color hashed from name), Segmented control, Progress (primary → warning >85% → destructive >100%), Chip, Stat, Confirm (alert), Drawer = bottom sheet, SimBadge.

## Navigation (Expo Router)
Tabs: Home `/`, Receipts `/receipts`, Scan `/scan` (coral center action), Analytics `/analytics`, Lists `/lists`, Assistant `/assistant`. Active tabs use an animated top indicator; motion follows the user's reduced-motion setting.
Stack: `/receipts/[id]`, `/merchants/[id]`, `/products/[id]`, `/categories/[name]`, `/lists/[id]`, `/settings`. Modal (full screen): `/scan` (camera → processing → review).

## Interaction patterns
Bottom sheets for filters, new list, budgets. Press-scale feedback (0.97). Destructive actions confirm via alert. Lists: tap row to expand inline editor; ± steppers; reorder with up/down.

## Charts (Victory Native)
Trend: bar or line, current vs previous period (grey, dashed), tap to select a bar. Category: donut 62% inner radius, tap slice → category. Merchant: ranked horizontal bars. Product: price line chart labelled "historical".

## TypeScript interfaces
See `src/lib/cartora/types.ts` (Merchant, Product, Receipt, LineItem, ShoppingList, ListItem, Budget, ChatMessage, Block, Settings).

## Mock services
- `mock-ocr.ts` — `simulateOcr(): OcrDraft` (merchantName, location, items[] with `uncertain`, tax, tip, confidence).
- `mock-ai.ts` — `respond(text, data, lastList): ChatMessage` with structured `blocks` (list, receipts, products, stats, bars, notice).
- `analytics.ts` — pure selectors over receipts; all screens derive from the same dataset.
