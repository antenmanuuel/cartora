import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, SlidersHorizontal, ScanLine, ReceiptText, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerFooter } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/cartora/store";
import { datePreset, total, inRange, type Range } from "@/lib/cartora/analytics";
import { money, norm, fmtDate, DAY } from "@/lib/cartora/format";
import { CATEGORIES, type Category } from "@/lib/cartora/types";
import { Screen, List, ReceiptRow, Chip, Empty } from "@/components/cartora/ui";
import { pageHead } from "@/lib/cartora/head";

export const Route = createFileRoute("/receipts/")({
  head: pageHead("Receipts", "Search and filter every receipt by merchant, product, date, category and amount."),
  validateSearch: (s: Record<string, unknown>): { merchant?: string } => (typeof s["merchant"] === "string" ? { merchant: s["merchant"] as string } : {}),
  component: Receipts,
});

const PRESETS: [string, string][] = [["today", "Today"], ["yesterday", "Yesterday"], ["this_week", "This week"], ["last_week", "Last week"], ["this_month", "This month"], ["last_month", "Last month"], ["last_30", "Last 30 days"], ["last_90", "Last 90 days"], ["this_year", "This year"], ["custom", "Custom range"]];

interface F { preset?: string; from?: string; to?: string; exact?: string; merchant?: string; location?: string; category?: Category; product?: string; min?: string; max?: string; currency?: string }

function Receipts() {
  const { receipts, merchants, products } = useStore();
  const sp = Route.useSearch();
  const [q, setQ] = useState("");
  const [f, setF] = useState<F>(sp.merchant ? { merchant: sp.merchant } : {});
  const [draft, setDraft] = useState<F>(f);
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState<"new" | "old" | "high" | "low">("new");

  const range: Range | null = useMemo(() => {
    if (f.exact) { const s = new Date(`${f.exact}T00:00`).getTime(); return { start: s, end: s + DAY }; }
    if (f.preset === "custom" && f.from && f.to) return { start: new Date(`${f.from}T00:00`).getTime(), end: new Date(`${f.to}T00:00`).getTime() + DAY };
    return f.preset ? datePreset(f.preset) : null;
  }, [f]);

  const filtered = useMemo(() => {
    const nq = norm(q);
    const out = receipts.filter((r) => {
      const m = merchants.find((x) => x.id === r.merchantId);
      if (nq && !(norm(m?.name ?? "").includes(nq) || norm(r.location).includes(nq) || r.items.some((i) => norm(i.name).includes(nq)))) return false;
      if (range && !inRange(r, range)) return false;
      if (f.merchant && r.merchantId !== f.merchant) return false;
      if (f.location && r.location !== f.location) return false;
      if (f.category && !r.items.some((i) => i.category === f.category)) return false;
      if (f.product && !r.items.some((i) => i.productId === f.product)) return false;
      if (f.currency && r.currency !== f.currency) return false;
      const t = total(r);
      if (f.min && t < Number(f.min)) return false;
      if (f.max && t > Number(f.max)) return false;
      return true;
    });
    return out.sort((a, b) => sort === "new" ? b.date.localeCompare(a.date) : sort === "old" ? a.date.localeCompare(b.date) : sort === "high" ? total(b) - total(a) : total(a) - total(b));
  }, [receipts, merchants, q, f, range, sort]);

  const groups = useMemo(() => {
    if (sort === "high" || sort === "low") return [{ label: "", items: filtered }];
    const g: { label: string; items: typeof filtered }[] = [];
    for (const r of filtered) {
      const label = fmtDate(r.date, { month: "long", year: "numeric" });
      const last = g[g.length - 1];
      if (last?.label === label) last.items.push(r); else g.push({ label, items: [r] });
    }
    return g;
  }, [filtered, sort]);

  const chips: [keyof F, string][] = [];
  if (f.preset) chips.push(["preset", PRESETS.find((p) => p[0] === f.preset)?.[1] ?? "Date"]);
  if (f.exact) chips.push(["exact", f.exact]);
  if (f.merchant) chips.push(["merchant", merchants.find((m) => m.id === f.merchant)?.name ?? "Merchant"]);
  if (f.location) chips.push(["location", f.location]);
  if (f.category) chips.push(["category", f.category]);
  if (f.product) chips.push(["product", products.find((p) => p.id === f.product)?.name ?? "Product"]);
  if (f.min) chips.push(["min", `≥ ${money(Number(f.min))}`]);
  if (f.max) chips.push(["max", `≤ ${money(Number(f.max))}`]);
  if (f.currency) chips.push(["currency", f.currency]);

  const locations = [...new Set(receipts.filter((r) => !draft.merchant || r.merchantId === draft.merchant).map((r) => r.location))].sort();
  const currencies = [...new Set(receipts.map((r) => r.currency))];
  const usedMerchants = merchants.filter((m) => receipts.some((r) => r.merchantId === m.id)).sort((a, b) => a.name.localeCompare(b.name));
  const sel = "h-11 w-full rounded-xl border bg-card px-3 text-[15px]";

  return (
    <Screen title="Receipts" right={<Link to="/scan" aria-label="Scan receipt" className="pressable flex h-11 items-center gap-1.5 rounded-full bg-primary px-3 text-[13px] font-semibold text-primary-foreground"><ScanLine className="size-4" /> Scan</Link>}>
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Merchant, product, contents" className="glass-control h-12 rounded-full border-0 pl-9 shadow-none" />
          </div>
          <button aria-label="Filters" onClick={() => { setDraft(f); setOpen(true); }} className="glass-control pressable relative flex size-12 items-center justify-center rounded-full">
            <SlidersHorizontal className="size-4" />
            {chips.length > 0 && <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">{chips.length}</span>}
          </button>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {chips.length ? chips.map(([k, l]) => (
            <Chip key={k} active onClick={() => setF({ ...f, [k]: undefined, ...(k === "preset" ? { from: undefined, to: undefined } : {}) })}><span className="flex items-center gap-1">{l}<X className="size-3" /></span></Chip>
          )) : PRESETS.slice(4, 8).map(([k, l]) => <Chip key={k} onClick={() => setF({ ...f, preset: k })}>{l}</Chip>)}
        </div>
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-muted-foreground"><b className="text-foreground tabular">{filtered.length}</b> receipts · <b className="text-foreground tabular">{money(filtered.reduce((s, r) => s + total(r), 0))}</b></span>
          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="bg-transparent font-medium text-primary">
            <option value="new">Newest first</option><option value="old">Oldest first</option><option value="high">Highest amount</option><option value="low">Lowest amount</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Empty icon={ReceiptText} title="No receipts found" text={receipts.length ? "Try a different search or clear some filters." : "Scan your first receipt to get started."} action={receipts.length ? <Button variant="secondary" onClick={() => { setF({}); setQ(""); }}>Clear filters</Button> : <Button asChild><Link to="/scan">Scan receipt</Link></Button>} />
      ) : groups.map((g) => (
        <div key={g.label || "all"} className="space-y-2">
          {g.label && <div className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">{g.label}</div>}
          <List>{g.items.map((r) => <ReceiptRow key={r.id} r={r} merchant={merchants.find((m) => m.id === r.merchantId)} />)}</List>
        </div>
      ))}

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="mx-auto max-h-[88vh] max-w-[440px]">
          <DrawerHeader><DrawerTitle>Filters</DrawerTitle></DrawerHeader>
          <div className="space-y-4 overflow-y-auto px-4 pb-2">
            <div className="space-y-2">
              <div className="text-[13px] font-semibold">Date</div>
              <div className="flex flex-wrap gap-2">{PRESETS.map(([k, l]) => <Chip key={k} active={draft.preset === k} onClick={() => setDraft({ ...draft, preset: draft.preset === k ? undefined : k, exact: undefined })}>{l}</Chip>)}</div>
              {draft.preset === "custom" && <div className="grid grid-cols-2 gap-2"><Input type="date" aria-label="From" value={draft.from ?? ""} onChange={(e) => setDraft({ ...draft, from: e.target.value })} /><Input type="date" aria-label="To" value={draft.to ?? ""} onChange={(e) => setDraft({ ...draft, to: e.target.value })} /></div>}
              <label className="block text-[13px] text-muted-foreground">Exact date<Input type="date" value={draft.exact ?? ""} onChange={(e) => setDraft({ ...draft, exact: e.target.value || undefined, preset: undefined })} className="mt-1" /></label>
            </div>
            <label className="block space-y-1 text-[13px] font-semibold">Merchant
              <select className={sel} value={draft.merchant ?? ""} onChange={(e) => setDraft({ ...draft, merchant: e.target.value || undefined, location: undefined })}><option value="">All merchants</option>{usedMerchants.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
            </label>
            <label className="block space-y-1 text-[13px] font-semibold">Store location
              <select className={sel} value={draft.location ?? ""} onChange={(e) => setDraft({ ...draft, location: e.target.value || undefined })}><option value="">All locations</option>{locations.map((l) => <option key={l}>{l}</option>)}</select>
            </label>
            <label className="block space-y-1 text-[13px] font-semibold">Category
              <select className={sel} value={draft.category ?? ""} onChange={(e) => setDraft({ ...draft, category: (e.target.value || undefined) as Category | undefined })}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <label className="block space-y-1 text-[13px] font-semibold">Product
              <select className={sel} value={draft.product ?? ""} onChange={(e) => setDraft({ ...draft, product: e.target.value || undefined })}><option value="">All products</option>{[...products].sort((a, b) => a.name.localeCompare(b.name)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <label className="text-[13px] font-semibold">Min $<Input type="number" value={draft.min ?? ""} onChange={(e) => setDraft({ ...draft, min: e.target.value || undefined })} className="mt-1" /></label>
              <label className="text-[13px] font-semibold">Max $<Input type="number" value={draft.max ?? ""} onChange={(e) => setDraft({ ...draft, max: e.target.value || undefined })} className="mt-1" /></label>
              <label className="text-[13px] font-semibold">Currency<select className="mt-1 h-9 w-full rounded-md border bg-card px-2" value={draft.currency ?? ""} onChange={(e) => setDraft({ ...draft, currency: e.target.value || undefined })}><option value="">Any</option>{currencies.map((c) => <option key={c}>{c}</option>)}</select></label>
            </div>
          </div>
          <DrawerFooter className="flex-row">
            <Button variant="secondary" className="flex-1" onClick={() => setDraft({})}>Reset</Button>
            <Button className="flex-[2]" onClick={() => { setF(draft); setOpen(false); }}>Show results</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Screen>
  );
}
