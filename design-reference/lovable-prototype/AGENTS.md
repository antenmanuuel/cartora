<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Cartora architecture
- All data lives in one persisted zustand store (`src/lib/cartora/store.ts`); every total/chart is derived via pure selectors in `analytics.ts` so numbers reconcile across screens.
- OCR and AI are deterministic local mocks (`mock-ocr.ts`, `mock-ai.ts`) kept separate from UI so they can be swapped for real services.
- Merchants and products are resolved by normalized name on save; never hardcode merchant lists in UI.
- `exactOptionalPropertyTypes` is off to keep prototype code concise.

## Design conventions
- Color comes only from the semantic tokens in `src/styles.css`; category/chart hues share one OKLCH lightness and chroma so they read as a set, and type on a fill follows the fill's lightness (ink on light fills, never white).
- Every tap target is at least 44px, or the whole row is the target; full-height layouts use `min-h-dvh`, not `min-h-screen`.
