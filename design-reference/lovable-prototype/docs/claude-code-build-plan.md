# Cartora — step-by-step build plan for Claude Code

Use this one step at a time. Paste a single step's prompt, let Claude Code finish it,
check the result, then paste the next. Each step is scoped so it can be reviewed and
reverted on its own.

Rules that carry across every step:

- One step per prompt. Do not let Claude Code "improve" neighbouring code.
- Keep the simulated labels ("Simulated", "prototype", "Demo mode") on mocked features.
- Every step ends with `bun run test` and `bun run lint` passing.

---

## Phase 1 — Baseline (do these first)

### Step 1 — Orient
> Read `CLAUDE.md`, `AGENTS.md`, and `docs/design-handoff.md`. Then run the app and tell
> me, in plain language, what each screen does and where the simulated parts are. Change
> no code.

**Check:** it names the scan flow, assistant, and sample data as simulated, unprompted.

### Step 2 — Lock the baseline
> Run `bun run test` and `bun run lint`. If either fails, fix only what is broken. Then
> commit the current state as "baseline" and tell me the commit hash.

**Check:** tests pass; a commit exists you can return to.

---

## Phase 2 — Real data layer

### Step 3 — Move persistence behind an interface
> Extract the store's read/write calls behind a small `storage` module so the app does
> not care whether data lives in browser storage or a server. Keep the same public API
> and the same selectors in `analytics.ts`. No behaviour change.

**Check:** app behaves identically; existing tests still pass; no new totals computed
outside `analytics.ts`.

### Step 4 — Add real accounts and a database
> Replace the demo sign-in with real accounts and move receipts, lists, and budgets into
> a server database behind the storage interface from Step 3. Keep the demo account as an
> option so the prototype still opens instantly.

**Check:** a second account sees none of the first account's data; demo mode still works.

### Step 5 — Reconcile the numbers
> Write tests proving receipt totals, category charts, and budget progress all derive
> from the same dataset and agree with each other. Fix any disagreement you find.

**Check:** new tests exist and fail if a total is changed in one place only.

---

## Phase 3 — Real capture

### Step 6 — Real camera
> Replace the simulated camera preview in the scan screen with the device camera. Keep
> the existing capture → processing → review flow and its layout. Keep the "Simulated"
> badge on the extraction result until Step 7.

**Check:** a real photo is captured and reaches the review screen.

### Step 7 — Real extraction
> Replace `mock-ocr.ts` with a real receipt-extraction service behind the same module
> boundary, and keep the mock as a fallback when the service is unavailable. Show the
> service's confidence per line item, and keep uncertain items flagged for editing.

**Check:** the review screen still lets the user correct merchant, items, tax, and tip
before saving; the mock still works offline.

### Step 8 — Save path hardening
> Make saving a scanned receipt idempotent and recoverable: a failed save must not leave
> a half-written receipt, and the draft must survive leaving the review screen.

**Check:** killing the save mid-way leaves no phantom receipt in the list.

---

## Phase 4 — Real assistant

### Step 9 — Swap the assistant's brain
> Replace the rule-based `mock-ai.ts` with a real model call behind the same boundary,
> keeping the structured `blocks` response shape so the UI does not change. Keep the
> rule-based path as a fallback.

**Check:** answers still render as the same list/receipt/product/stat blocks.

### Step 10 — Ground it in the user's data
> Make assistant answers use only the signed-in user's own receipts and lists, and show
> which receipts an answer came from.

**Check:** an answer names its source receipts; it cannot surface another user's data.

---

## Phase 5 — Finish

### Step 11 — Accessibility pass
> Run an accessibility audit on every screen: focus order, contrast in both themes,
> 44px targets, screen-reader announcements for state changes. Fix what fails.

**Check:** a list of what was checked and what changed.

### Step 12 — Ship prep
> Add loading, empty, and error states for every screen that now talks to a server, plus
> offline behaviour. Then update `docs/design-handoff.md` to match the real architecture.

**Check:** every screen has a visible empty and error state.

---

## If a step goes wrong

```sh
git diff                 # what changed
git checkout -- .        # throw the step away
git log --oneline -10    # find the baseline commit
```

Re-run the step with a tighter prompt rather than letting a second round of edits pile on.
