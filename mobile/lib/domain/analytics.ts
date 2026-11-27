import { lineTotal } from './money';
import type { Budget, Category, CurrencyCode, Merchant, MinorUnits, Product, Receipt } from './types';

export const DAY_MS = 86_400_000;

export type Range = { start: number; end: number };

export type SpendQuery = {
  currency: CurrencyCode;
  range: Range;
  merchantId?: string;
  category?: Category;
  productId?: string;
};

export const subtotal = (r: Receipt): MinorUnits =>
  r.items.reduce((sum, item) => sum + lineTotal(item), 0);

export const total = (r: Receipt): MinorUnits => subtotal(r) + r.tax + r.tip;

export const inRange = (r: Receipt, range: Range) => {
  const t = new Date(r.date).getTime();
  return t >= range.start && t < range.end;
};

const inScope = (r: Receipt, q: SpendQuery) =>
  r.currency === q.currency && inRange(r, q.range) && (!q.merchantId || r.merchantId === q.merchantId);

const lineMatches = (item: Receipt['items'][number], q: SpendQuery) =>
  (!q.category || item.category === q.category) && (!q.productId || item.productId === q.productId);

// Tax and tip only count when the query isn't narrowed to a category or product.
function receiptSpend(r: Receipt, q: SpendQuery): MinorUnits {
  if (!q.category && !q.productId) return total(r);
  return r.items.filter((item) => lineMatches(item, q)).reduce((sum, item) => sum + lineTotal(item), 0);
}

export function currenciesIn(receipts: Receipt[]): CurrencyCode[] {
  const counts = new Map<CurrencyCode, number>();
  for (const r of receipts) counts.set(r.currency, (counts.get(r.currency) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([currency]) => currency);
}

export function receiptsIn(receipts: Receipt[], q: SpendQuery): Receipt[] {
  return receipts.filter((r) => inScope(r, q));
}

export function sumSpend(receipts: Receipt[], q: SpendQuery): MinorUnits {
  return receiptsIn(receipts, q).reduce((sum, r) => sum + receiptSpend(r, q), 0);
}

export type Period = 'week' | 'month' | 'quarter' | 'year';

// Current period to date, and the same length immediately before it.
export function periodRange(period: Period, now = Date.now()): { current: Range; previous: Range } {
  const d = new Date(now);
  let start: Date;
  if (period === 'week') {
    start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  } else if (period === 'month') {
    start = new Date(d.getFullYear(), d.getMonth(), 1);
  } else if (period === 'quarter') {
    start = new Date(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3, 1);
  } else {
    start = new Date(d.getFullYear(), 0, 1);
  }
  const s = start.getTime();
  const length = Math.max(now - s, DAY_MS);
  return { current: { start: s, end: now }, previous: { start: s - length, end: s } };
}

export type DatePreset =
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'last_week'
  | 'this_month'
  | 'last_month'
  | 'last_7'
  | 'last_30'
  | 'last_90'
  | 'this_year'
  | 'last_year';

export function datePreset(preset: DatePreset, now = Date.now()): Range {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const t = today.getTime();
  const y = today.getFullYear();
  const m = today.getMonth();
  const weekday = (today.getDay() + 6) % 7;
  const daysAgo = (n: number) => new Date(y, m, today.getDate() - n).getTime();
  const tomorrow = daysAgo(-1);

  switch (preset) {
    case 'today':
      return { start: t, end: tomorrow };
    case 'yesterday':
      return { start: daysAgo(1), end: t };
    case 'this_week':
      return { start: daysAgo(weekday), end: tomorrow };
    case 'last_week':
      return { start: daysAgo(weekday + 7), end: daysAgo(weekday) };
    case 'this_month':
      return { start: new Date(y, m, 1).getTime(), end: tomorrow };
    case 'last_month':
      return { start: new Date(y, m - 1, 1).getTime(), end: new Date(y, m, 1).getTime() };
    case 'last_7':
      return { start: daysAgo(6), end: tomorrow };
    case 'last_30':
      return { start: daysAgo(29), end: tomorrow };
    case 'last_90':
      return { start: daysAgo(89), end: tomorrow };
    case 'this_year':
      return { start: new Date(y, 0, 1).getTime(), end: tomorrow };
    case 'last_year':
      return { start: new Date(y - 1, 0, 1).getTime(), end: new Date(y, 0, 1).getTime() };
  }
}

// Fractional change vs the previous period; null when there's nothing to compare against.
export function periodChange(current: MinorUnits, previous: MinorUnits): number | null {
  return previous === 0 ? null : (current - previous) / previous;
}

export type BudgetStatus = { spent: MinorUnits; remaining: MinorUnits; ratio: number };

export function budgetStatus(budget: Budget, receipts: Receipt[], now = Date.now()): BudgetStatus {
  const q: SpendQuery = { currency: budget.currency, range: periodRange('month', now).current };
  if (budget.kind === 'category') q.category = budget.target as Category;
  if (budget.kind === 'merchant') q.merchantId = budget.target;
  const spent = sumSpend(receipts, q);
  return { spent, remaining: budget.amount - spent, ratio: budget.amount === 0 ? 0 : spent / budget.amount };
}

export type TrendBucket = 'day' | 'week' | 'month';
export type TrendPoint = { key: number; label: string; value: MinorUnits };

function bucketStart(t: number, bucket: TrendBucket): number {
  const d = new Date(t);
  if (bucket === 'month') return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (bucket === 'week') day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day.getTime();
}

function bucketLabel(key: number, bucket: TrendBucket): string {
  const d = new Date(key);
  if (bucket === 'day') return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
  if (bucket === 'week') return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return d.toLocaleDateString('en-US', { month: 'short' });
}

export function spendTrend(receipts: Receipt[], q: SpendQuery): { bucket: TrendBucket; points: TrendPoint[] } {
  const days = Math.max(1, Math.ceil((q.range.end - q.range.start) / DAY_MS));
  const bucket: TrendBucket = days <= 14 ? 'day' : days <= 120 ? 'week' : 'month';
  const points = new Map<number, TrendPoint>();

  for (let t = q.range.start; t < q.range.end; t += DAY_MS) {
    const key = bucketStart(t, bucket);
    if (!points.has(key)) points.set(key, { key, label: bucketLabel(key, bucket), value: 0 });
  }
  for (const r of receipts) {
    if (!inScope(r, q)) continue;
    const key = bucketStart(new Date(r.date).getTime(), bucket);
    const point = points.get(key) ?? { key, label: bucketLabel(key, bucket), value: 0 };
    point.value += receiptSpend(r, q);
    points.set(key, point);
  }
  return { bucket, points: [...points.values()].sort((a, b) => a.key - b.key) };
}

export type MerchantSpend = {
  merchantId: string;
  name: string;
  value: MinorUnits;
  visits: number;
  share: number;
  averagePerVisit: MinorUnits | null;
};

export function spendByMerchant(receipts: Receipt[], merchants: Merchant[], q: SpendQuery): MerchantSpend[] {
  const names = new Map(merchants.map((m) => [m.id, m.name]));
  const rows = new Map<string, { value: number; visits: number }>();

  for (const r of receipts) {
    if (!inScope(r, q)) continue;
    const value = receiptSpend(r, q);
    if (value === 0) continue;
    const row = rows.get(r.merchantId) ?? { value: 0, visits: 0 };
    row.value += value;
    if (!r.isRefund) row.visits += 1;
    rows.set(r.merchantId, row);
  }

  const overall = [...rows.values()].reduce((sum, row) => sum + row.value, 0);
  return [...rows.entries()]
    .map(([merchantId, row]) => ({
      merchantId,
      name: names.get(merchantId) ?? 'Unknown merchant',
      value: row.value,
      visits: row.visits,
      share: overall === 0 ? 0 : row.value / overall,
      averagePerVisit: row.visits === 0 ? null : Math.round(row.value / row.visits),
    }))
    .sort((a, b) => b.value - a.value);
}

export type CategorySpend = { category: Category; value: MinorUnits; share: number };

// Line items by category, with tax and tips as a separate adjustment so the parts sum to the total.
export function spendByCategory(
  receipts: Receipt[],
  q: SpendQuery,
): { rows: CategorySpend[]; adjustments: MinorUnits } {
  const byCategory = new Map<Category, number>();
  let adjustments = 0;

  for (const r of receipts) {
    if (!inScope(r, q)) continue;
    for (const item of r.items) {
      if (!lineMatches(item, q)) continue;
      byCategory.set(item.category, (byCategory.get(item.category) ?? 0) + lineTotal(item));
    }
    if (!q.category && !q.productId) adjustments += r.tax + r.tip;
  }

  const overall = [...byCategory.values()].reduce((sum, v) => sum + v, 0) + adjustments;
  const rows = [...byCategory.entries()]
    .map(([category, value]) => ({ category, value, share: overall === 0 ? 0 : value / overall }))
    .sort((a, b) => b.value - a.value);
  return { rows, adjustments };
}

export type PricePoint = { date: string; unitPrice: MinorUnits; merchantId: string; receiptId: string };

export type ProductStat = {
  product: Product;
  occasions: number;
  quantity: number;
  spend: MinorUnits;
  averagePrice: MinorUnits;
  lastPrice: MinorUnits;
  lowestPrice: MinorUnits;
  highestPrice: MinorUnits;
  firstDate: string;
  lastDate: string;
  averageIntervalDays: number | null;
  medianIntervalDays: number | null;
  preferredMerchantId: string;
  priceChange: number;
  history: PricePoint[];
};

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

// Refunds are excluded: they aren't purchases.
export function productStats(
  receipts: Receipt[],
  products: Product[],
  q: { currency: CurrencyCode; range?: Range; merchantId?: string },
): ProductStat[] {
  const history = new Map<string, PricePoint[]>();
  const totals = new Map<string, { quantity: number; spend: number; merchantVisits: Map<string, number> }>();
  const sorted = [...receipts].sort((a, b) => a.date.localeCompare(b.date));

  for (const r of sorted) {
    if (r.isRefund || r.currency !== q.currency) continue;
    if (q.range && !inRange(r, q.range)) continue;
    if (q.merchantId && r.merchantId !== q.merchantId) continue;
    for (const item of r.items) {
      if (!item.productId) continue;
      const points = history.get(item.productId) ?? [];
      points.push({ date: r.date, unitPrice: item.unitPrice, merchantId: r.merchantId, receiptId: r.id });
      history.set(item.productId, points);

      const t = totals.get(item.productId) ?? { quantity: 0, spend: 0, merchantVisits: new Map() };
      t.quantity += item.qty;
      t.spend += lineTotal(item);
      t.merchantVisits.set(r.merchantId, (t.merchantVisits.get(r.merchantId) ?? 0) + 1);
      totals.set(item.productId, t);
    }
  }

  const stats: ProductStat[] = [];
  for (const product of products) {
    const points = history.get(product.id);
    const t = totals.get(product.id);
    if (!points?.length || !t) continue;

    const prices = points.map((p) => p.unitPrice);
    const occasionTimes = [...new Map(points.map((p) => [p.receiptId, new Date(p.date).getTime()])).values()];
    const gaps = occasionTimes.slice(1).map((time, i) => (time - occasionTimes[i]!) / DAY_MS);
    const first = points[0]!;
    const last = points[points.length - 1]!;

    stats.push({
      product,
      occasions: occasionTimes.length,
      quantity: t.quantity,
      spend: t.spend,
      averagePrice: Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length),
      lastPrice: last.unitPrice,
      lowestPrice: Math.min(...prices),
      highestPrice: Math.max(...prices),
      firstDate: first.date,
      lastDate: last.date,
      averageIntervalDays: gaps.length ? Math.round(gaps.reduce((sum, g) => sum + g, 0) / gaps.length) : null,
      medianIntervalDays: gaps.length ? Math.round(median(gaps)) : null,
      preferredMerchantId: [...t.merchantVisits.entries()].sort((a, b) => b[1] - a[1])[0]![0],
      priceChange: first.unitPrice === 0 ? 0 : (last.unitPrice - first.unitPrice) / first.unitPrice,
      history: points,
    });
  }
  return stats.sort((a, b) => b.occasions - a.occasions);
}

export type RestockSuggestion = { stat: ProductStat; daysSinceLast: number };

// Estimates only: Cartora doesn't know what's actually in the pantry.
export function restockSuggestions(stats: ProductStat[], now = Date.now()): RestockSuggestion[] {
  return stats
    .filter((s) => s.medianIntervalDays !== null && s.medianIntervalDays <= 30 && s.occasions >= 4)
    .map((stat) => ({ stat, daysSinceLast: Math.floor((now - new Date(stat.lastDate).getTime()) / DAY_MS) }))
    .filter(({ stat, daysSinceLast }) => daysSinceLast >= stat.medianIntervalDays! * 0.9)
    .sort((a, b) => b.daysSinceLast / b.stat.medianIntervalDays! - a.daysSinceLast / a.stat.medianIntervalDays!);
}
