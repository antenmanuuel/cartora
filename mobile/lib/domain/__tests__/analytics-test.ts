import {
  DAY_MS,
  budgetStatus,
  currenciesIn,
  datePreset,
  periodChange,
  periodRange,
  productStats,
  restockSuggestions,
  spendByCategory,
  spendByMerchant,
  spendTrend,
  sumSpend,
  total,
  type SpendQuery,
} from '../analytics';
import type { Budget, LineItem, Merchant, Product, Receipt } from '../types';

const NOW = new Date(2026, 10, 25, 12).getTime();
const at = (daysAgo: number) => new Date(NOW - daysAgo * DAY_MS).toISOString();

let lineId = 0;
const line = (productId: string, category: LineItem['category'], qty: number, unitPrice: number, discount = 0): LineItem => ({
  id: `li_${lineId++}`,
  productId,
  name: productId,
  category,
  qty,
  unitPrice,
  discount,
});

const receipt = (id: string, merchantId: string, daysAgo: number, items: LineItem[], extra: Partial<Receipt> = {}): Receipt => ({
  id,
  merchantId,
  location: merchantId,
  date: at(daysAgo),
  currency: 'USD',
  items,
  tax: 0,
  tip: 0,
  ...extra,
});

const merchants: Merchant[] = [
  { id: 'm_tj', name: "Trader Joe's", kind: 'Grocery', locations: [] },
  { id: 'm_cafe', name: 'Bluebird Café', kind: 'Café', locations: [] },
  { id: 'm_paris', name: 'Monoprix', kind: 'Supermarket', locations: [] },
];

const products: Product[] = [
  { id: 'milk', name: 'Whole milk', category: 'Dairy' },
  { id: 'eggs', name: 'Eggs', category: 'Dairy' },
  { id: 'latte', name: 'Oat latte', category: 'Dining' },
];

const receipts: Receipt[] = [
  receipt('r1', 'm_tj', 21, [line('milk', 'Dairy', 1, 429), line('eggs', 'Dairy', 6, 100, 50)]),
  receipt('r2', 'm_tj', 14, [line('milk', 'Dairy', 2, 439)]),
  receipt('r3', 'm_cafe', 10, [line('latte', 'Dining', 1, 575)], { tax: 53, tip: 100 }),
  receipt('r4', 'm_tj', 4, [line('milk', 'Dairy', 1, 449)]),
  receipt('r5', 'm_tj', 3, [line('milk', 'Dairy', -1, 449)], { isRefund: true }),
  receipt('r6', 'm_paris', 2, [line('milk', 'Dairy', 1, 189)], { currency: 'EUR', tax: 10 }),
];

const usd = (overrides: Partial<SpendQuery> = {}): SpendQuery => ({
  currency: 'USD',
  range: { start: NOW - 30 * DAY_MS, end: NOW },
  ...overrides,
});

describe('totals', () => {
  test('a receipt total is its line totals plus tax and tip', () => {
    expect(total(receipts[0]!)).toBe(429 + 600 - 50);
    expect(total(receipts[2]!)).toBe(575 + 53 + 100);
  });

  test('sumSpend never mixes currencies', () => {
    expect(sumSpend(receipts, usd())).toBe(979 + 878 + 728 + 449 - 449);
    expect(sumSpend(receipts, usd({ currency: 'EUR' }))).toBe(199);
  });

  test('narrowing to a category drops tax and tip', () => {
    expect(sumSpend(receipts, usd({ category: 'Dining' }))).toBe(575);
  });

  test('lists currencies by how often they appear', () => {
    expect(currenciesIn(receipts)).toEqual(['USD', 'EUR']);
  });
});

describe('breakdowns reconcile with the overall total', () => {
  const q = usd();
  const overall = sumSpend(receipts, q);

  test('merchant rows sum to the total', () => {
    const rows = spendByMerchant(receipts, merchants, q);
    expect(rows.reduce((sum, r) => sum + r.value, 0)).toBe(overall);
  });

  test('category rows plus tax and tip sum to the total', () => {
    const { rows, adjustments } = spendByCategory(receipts, q);
    expect(rows.reduce((sum, r) => sum + r.value, 0) + adjustments).toBe(overall);
    expect(adjustments).toBe(153);
  });

  test('trend points sum to the total', () => {
    const { points } = spendTrend(receipts, q);
    expect(points.reduce((sum, p) => sum + p.value, 0)).toBe(overall);
  });

  test('refunds lower spend but are not visits', () => {
    const tj = spendByMerchant(receipts, merchants, q).find((r) => r.merchantId === 'm_tj')!;
    expect(tj.visits).toBe(3);
    expect(tj.value).toBe(979 + 878 + 449 - 449);
  });
});

describe('spendTrend buckets', () => {
  test.each([
    [7, 'day'],
    [30, 'week'],
    [180, 'month'],
  ])('a %i-day range uses %s buckets', (days, bucket) => {
    expect(spendTrend(receipts, usd({ range: { start: NOW - days * DAY_MS, end: NOW } })).bucket).toBe(bucket);
  });
});

describe('productStats', () => {
  const stats = productStats(receipts, products, { currency: 'USD' });
  const milk = stats.find((s) => s.product.id === 'milk')!;
  const eggs = stats.find((s) => s.product.id === 'eggs')!;

  test('six eggs on one receipt is one purchase occasion', () => {
    expect(eggs.occasions).toBe(1);
    expect(eggs.quantity).toBe(6);
    expect(eggs.averageIntervalDays).toBeNull();
  });

  test('tracks price history, excluding refunds and other currencies', () => {
    expect(milk.occasions).toBe(3);
    expect(milk.history.map((p) => p.unitPrice)).toEqual([429, 439, 449]);
    expect(milk.lowestPrice).toBe(429);
    expect(milk.highestPrice).toBe(449);
    expect(milk.lastPrice).toBe(449);
    expect(milk.priceChange).toBeCloseTo(20 / 429);
  });

  test('reports mean and median purchase intervals', () => {
    expect(milk.averageIntervalDays).toBe(9);
    expect(milk.medianIntervalDays).toBe(9);
  });
});

describe('restockSuggestions', () => {
  test('suggests products overdue against their median interval', () => {
    const weekly = Array.from({ length: 4 }, (_, i) =>
      receipt(`w${i}`, 'm_tj', 24 - i * 7, [line('milk', 'Dairy', 1, 429)]),
    );
    const stats = productStats(weekly, products, { currency: 'USD' });

    expect(restockSuggestions(stats, NOW)).toEqual([]);
    expect(restockSuggestions(stats, NOW + 4 * DAY_MS).map((s) => s.stat.product.id)).toEqual(['milk']);
  });
});

describe('periodChange', () => {
  test('is the fractional change against the previous period', () => {
    expect(periodChange(1200, 1000)).toBeCloseTo(0.2);
    expect(periodChange(800, 1000)).toBeCloseTo(-0.2);
  });

  test('is null when there is no previous spending to compare with', () => {
    expect(periodChange(500, 0)).toBeNull();
  });
});

describe('budgetStatus', () => {
  const budget = (overrides: Partial<Budget>): Budget => ({
    id: 'b',
    label: 'Budget',
    kind: 'overall',
    currency: 'USD',
    amount: 2000,
    ...overrides,
  });

  test('an overall budget counts this month’s spending in its currency', () => {
    const status = budgetStatus(budget({}), receipts, NOW);
    expect(status.spent).toBe(sumSpend(receipts, { currency: 'USD', range: periodRange('month', NOW).current }));
    expect(status.remaining).toBe(2000 - status.spent);
  });

  test('a category budget only counts that category', () => {
    const status = budgetStatus(budget({ kind: 'category', target: 'Dining', amount: 1000 }), receipts, NOW);
    expect(status.spent).toBe(575);
    expect(status.ratio).toBeCloseTo(0.575);
  });

  test('a merchant budget can go over', () => {
    const status = budgetStatus(budget({ kind: 'merchant', target: 'm_tj', amount: 1000 }), receipts, NOW);
    expect(status.spent).toBe(979 + 878 + 449 - 449);
    expect(status.remaining).toBeLessThan(0);
    expect(status.ratio).toBeGreaterThan(1);
  });
});

describe('date ranges', () => {
  test('this month runs from the 1st to the end of today', () => {
    const r = datePreset('this_month', NOW);
    expect(new Date(r.start)).toEqual(new Date(2026, 10, 1));
    expect(new Date(r.end)).toEqual(new Date(2026, 10, 26));
  });

  test('last month covers the whole previous month', () => {
    const r = datePreset('last_month', NOW);
    expect(new Date(r.start)).toEqual(new Date(2026, 9, 1));
    expect(new Date(r.end)).toEqual(new Date(2026, 10, 1));
  });

  test('last 7 days includes today', () => {
    const r = datePreset('last_7', NOW);
    expect((r.end - r.start) / DAY_MS).toBe(7);
  });

  test('the previous week is the same length as this week so far', () => {
    const { current, previous } = periodRange('week', NOW);
    expect(new Date(current.start)).toEqual(new Date(2026, 10, 23));
    expect(previous.end).toBe(current.start);
    expect(previous.end - previous.start).toBe(current.end - current.start);
  });
});
