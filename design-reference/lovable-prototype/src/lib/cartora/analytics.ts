import type { Category, Merchant, Product, Receipt } from "./types";
import { DAY, round2 } from "./format";

export const lineTotal = (it: { qty: number; unitPrice: number; discount: number }) => round2(it.qty * it.unitPrice - it.discount);
export const subtotal = (r: Receipt) => round2(r.items.reduce((s, it) => s + lineTotal(it), 0));
export const total = (r: Receipt) => round2(subtotal(r) + r.tax + r.tip);
export const discounts = (r: Receipt) => round2(r.items.reduce((s, it) => s + it.discount, 0));

export type Period = "week" | "month" | "quarter" | "year" | "custom";
export interface Range { start: number; end: number }

export function periodRange(p: Period, now = Date.now(), custom?: Range): { cur: Range; prev: Range } {
  if (p === "custom" && custom) {
    const len = custom.end - custom.start;
    return { cur: custom, prev: { start: custom.start - len, end: custom.start } };
  }
  const d = new Date(now);
  let start: Date;
  if (p === "week") { start = new Date(d); start.setHours(0, 0, 0, 0); start.setDate(d.getDate() - ((d.getDay() + 6) % 7)); }
  else if (p === "month") start = new Date(d.getFullYear(), d.getMonth(), 1);
  else if (p === "quarter") start = new Date(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3, 1);
  else start = new Date(d.getFullYear(), 0, 1);
  const s = start.getTime();
  const len = now - s;
  return { cur: { start: s, end: now }, prev: { start: s - Math.max(len, DAY), end: s } };
}

export function datePreset(key: string, now = Date.now()): Range | null {
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const t = today.getTime();
  const dow = (today.getDay() + 6) % 7;
  switch (key) {
    case "today": return { start: t, end: t + DAY };
    case "yesterday": return { start: t - DAY, end: t };
    case "this_week": return { start: t - dow * DAY, end: t + DAY };
    case "last_week": return { start: t - (dow + 7) * DAY, end: t - dow * DAY };
    case "this_month": return { start: new Date(today.getFullYear(), today.getMonth(), 1).getTime(), end: t + DAY };
    case "last_month": return { start: new Date(today.getFullYear(), today.getMonth() - 1, 1).getTime(), end: new Date(today.getFullYear(), today.getMonth(), 1).getTime() };
    case "last_30": return { start: t - 29 * DAY, end: t + DAY };
    case "last_90": return { start: t - 89 * DAY, end: t + DAY };
    case "this_year": return { start: new Date(today.getFullYear(), 0, 1).getTime(), end: t + DAY };
    default: return null;
  }
}

export const inRange = (r: Receipt, range: Range) => { const t = new Date(r.date).getTime(); return t >= range.start && t < range.end; };

export interface LineFilter { merchantId?: string; category?: Category; productId?: string }

/** Spend attributable to a receipt under line-level filters (tax/tip only counted when unfiltered by category/product). */
export function filteredSpend(r: Receipt, f: LineFilter) {
  if (f.merchantId && r.merchantId !== f.merchantId) return 0;
  if (!f.category && !f.productId) return total(r);
  return round2(r.items.filter((it) => (!f.category || it.category === f.category) && (!f.productId || it.productId === f.productId)).reduce((s, it) => s + lineTotal(it), 0));
}

export function sumSpend(receipts: Receipt[], range: Range, f: LineFilter = {}) {
  return round2(receipts.filter((r) => inRange(r, range)).reduce((s, r) => s + filteredSpend(r, f), 0));
}

export function trend(receipts: Receipt[], range: Range, f: LineFilter = {}) {
  const days = Math.max(1, Math.ceil((range.end - range.start) / DAY));
  const bucket = days <= 14 ? "day" : days <= 120 ? "week" : "month";
  const map = new Map<string, { label: string; value: number; key: number }>();
  const keyOf = (t: number) => {
    const d = new Date(t);
    if (bucket === "day") { d.setHours(0, 0, 0, 0); return { k: d.getTime(), label: d.toLocaleDateString("en-US", { weekday: "short", day: "numeric" }) }; }
    if (bucket === "week") { d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return { k: d.getTime(), label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) }; }
    const m = new Date(d.getFullYear(), d.getMonth(), 1); return { k: m.getTime(), label: m.toLocaleDateString("en-US", { month: "short" }) };
  };
  for (let t = range.start; t < range.end; t += DAY) { const { k, label } = keyOf(t); if (!map.has(String(k))) map.set(String(k), { label, value: 0, key: k }); }
  for (const r of receipts) {
    if (!inRange(r, range)) continue;
    const { k, label } = keyOf(new Date(r.date).getTime());
    const e = map.get(String(k)) ?? { label, value: 0, key: k };
    e.value = round2(e.value + filteredSpend(r, f));
    map.set(String(k), e);
  }
  return { bucket, data: [...map.values()].sort((a, b) => a.key - b.key) };
}

export function byMerchant(receipts: Receipt[], merchants: Merchant[], range: Range, f: LineFilter = {}) {
  const map = new Map<string, { id: string; name: string; value: number; visits: number }>();
  for (const r of receipts) {
    if (!inRange(r, range)) continue;
    const v = filteredSpend(r, f);
    if (v === 0) continue;
    const m = merchants.find((x) => x.id === r.merchantId);
    const e = map.get(r.merchantId) ?? { id: r.merchantId, name: m?.name ?? "Unknown", value: 0, visits: 0 };
    e.value = round2(e.value + v); e.visits += r.isRefund ? 0 : 1;
    map.set(r.merchantId, e);
  }
  const all = [...map.values()].sort((a, b) => b.value - a.value);
  const tot = all.reduce((s, x) => s + x.value, 0) || 1;
  return all.map((x) => ({ ...x, pct: x.value / tot, avg: x.visits ? x.value / x.visits : 0 }));
}

/** Category breakdown from line items; tax & tips reported as a separate adjustment bucket so totals reconcile. */
export function byCategory(receipts: Receipt[], range: Range, f: LineFilter = {}) {
  const map = new Map<string, number>();
  let adj = 0;
  for (const r of receipts) {
    if (!inRange(r, range) || (f.merchantId && r.merchantId !== f.merchantId)) continue;
    for (const it of r.items) {
      if (f.productId && it.productId !== f.productId) continue;
      if (f.category && it.category !== f.category) continue;
      map.set(it.category, round2((map.get(it.category) ?? 0) + lineTotal(it)));
    }
    if (!f.category && !f.productId) adj += r.tax + r.tip;
  }
  const rows = [...map.entries()].map(([name, value]) => ({ name: name as Category, value })).sort((a, b) => b.value - a.value);
  const tot = rows.reduce((s, x) => s + x.value, 0) + adj || 1;
  return { rows: rows.map((r) => ({ ...r, pct: r.value / tot })), adjustments: round2(adj) };
}

export interface ProductStat {
  product: Product;
  occasions: number;
  qty: number;
  spend: number;
  avg: number;
  last: number;
  low: number;
  high: number;
  lastDate: string;
  firstDate: string;
  interval: number | null; // typical days between purchases
  preferredMerchantId: string;
  history: { date: string; price: number; merchantId: string; receiptId: string }[];
  change: number; // pct change first->last price
}

export function productStats(receipts: Receipt[], products: Product[], range?: Range, f: { merchantId?: string } = {}): ProductStat[] {
  const out: ProductStat[] = [];
  const byId = new Map<string, ProductStat["history"]>();
  const qtyById = new Map<string, { qty: number; spend: number; merchants: Map<string, number> }>();
  const sorted = [...receipts].sort((a, b) => a.date.localeCompare(b.date));
  for (const r of sorted) {
    if (r.isRefund) continue;
    if (range && !inRange(r, range)) continue;
    if (f.merchantId && r.merchantId !== f.merchantId) continue;
    for (const it of r.items) {
      if (!it.productId) continue;
      const h = byId.get(it.productId) ?? [];
      h.push({ date: r.date, price: it.unitPrice, merchantId: r.merchantId, receiptId: r.id });
      byId.set(it.productId, h);
      const q = qtyById.get(it.productId) ?? { qty: 0, spend: 0, merchants: new Map() };
      q.qty += it.qty; q.spend += lineTotal(it); q.merchants.set(r.merchantId, (q.merchants.get(r.merchantId) ?? 0) + 1);
      qtyById.set(it.productId, q);
    }
  }
  for (const p of products) {
    const h = byId.get(p.id); const q = qtyById.get(p.id);
    if (!h || !q || h.length === 0) continue;
    const prices = h.map((x) => x.price);
    const occasions = new Set(h.map((x) => x.receiptId)).size;
    const first = h[0]!; const last = h[h.length - 1]!;
    const span = (new Date(last.date).getTime() - new Date(first.date).getTime()) / DAY;
    out.push({
      product: p, occasions, qty: round2(q.qty), spend: round2(q.spend),
      avg: round2(prices.reduce((s, x) => s + x, 0) / prices.length), last: last.price,
      low: Math.min(...prices), high: Math.max(...prices), lastDate: last.date, firstDate: first.date,
      interval: occasions > 1 ? Math.round(span / (occasions - 1)) : null,
      preferredMerchantId: [...q.merchants.entries()].sort((a, b) => b[1] - a[1])[0]![0],
      history: h, change: first.price ? (last.price - first.price) / first.price : 0,
    });
  }
  return out.sort((a, b) => b.occasions - a.occasions);
}

export function restockSuggestions(stats: ProductStat[], now = Date.now()) {
  return stats
    .filter((s) => s.interval && s.interval <= 30 && s.occasions >= 4)
    .map((s) => ({ s, since: Math.floor((now - new Date(s.lastDate).getTime()) / DAY) }))
    .filter((x) => x.since >= (x.s.interval ?? 99) * 0.9)
    .sort((a, b) => b.since / (b.s.interval ?? 1) - a.since / (a.s.interval ?? 1));
}
