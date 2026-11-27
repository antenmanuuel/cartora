import {
  DAY_MS,
  currenciesIn,
  productStats,
  spendByCategory,
  spendByMerchant,
  spendTrend,
  sumSpend,
  total,
  type SpendQuery,
} from '../../domain/analytics';
import { buildSeed } from '../seed';

const NOW = new Date(2026, 10, 25, 12).getTime();
const seed = buildSeed(NOW);
const sixMonths = { start: NOW - 183 * DAY_MS, end: NOW + DAY_MS };

describe('demo seed', () => {
  test('is large enough to exercise analytics', () => {
    expect(seed.receipts.length).toBeGreaterThanOrEqual(60);
    expect(seed.products.length).toBeGreaterThanOrEqual(50);
    expect(seed.merchants.length).toBeGreaterThanOrEqual(10);
  });

  test('is identical every time it is built', () => {
    expect(buildSeed(NOW)).toEqual(seed);
  });

  test('stores every amount as an integer', () => {
    for (const r of seed.receipts) {
      expect(Number.isInteger(r.tax) && Number.isInteger(r.tip)).toBe(true);
      for (const item of r.items) {
        expect(Number.isInteger(item.unitPrice) && Number.isInteger(item.discount)).toBe(true);
      }
    }
  });

  test('only references merchants and products that exist', () => {
    const merchantIds = new Set(seed.merchants.map((m) => m.id));
    const productIds = new Set(seed.products.map((p) => p.id));
    for (const r of seed.receipts) {
      expect(merchantIds.has(r.merchantId)).toBe(true);
      for (const item of r.items) expect(productIds.has(item.productId!)).toBe(true);
    }
  });

  test('covers refunds, discounts, tips, multiple locations, and more than one currency', () => {
    expect(seed.receipts.some((r) => r.isRefund)).toBe(true);
    expect(seed.receipts.some((r) => r.items.some((i) => i.discount > 0))).toBe(true);
    expect(seed.receipts.some((r) => r.tip > 0)).toBe(true);
    const costcoLocations = new Set(seed.receipts.filter((r) => r.merchantId === 'm_costco').map((r) => r.location));
    expect(costcoLocations.size).toBeGreaterThan(1);
    expect(currenciesIn(seed.receipts)).toEqual(['USD', 'EUR']);
  });

  test('has recurring products with price history', () => {
    const milk = productStats(seed.receipts, seed.products, { currency: 'USD' }).find((s) => s.product.id === 'p_milk')!;
    expect(milk.occasions).toBeGreaterThanOrEqual(10);
    expect(milk.medianIntervalDays).not.toBeNull();
  });
});

describe.each(['USD', 'EUR'])('seed totals reconcile in %s', (currency) => {
  const q: SpendQuery = { currency, range: sixMonths };
  const overall = sumSpend(seed.receipts, q);

  test('the overall total equals the sum of receipt totals', () => {
    const direct = seed.receipts.filter((r) => r.currency === currency).reduce((sum, r) => sum + total(r), 0);
    expect(overall).toBe(direct);
    expect(overall).toBeGreaterThan(0);
  });

  test('merchants, categories, and trend all add up to the same total', () => {
    expect(spendByMerchant(seed.receipts, seed.merchants, q).reduce((sum, r) => sum + r.value, 0)).toBe(overall);

    const { rows, adjustments } = spendByCategory(seed.receipts, q);
    expect(rows.reduce((sum, r) => sum + r.value, 0) + adjustments).toBe(overall);

    expect(spendTrend(seed.receipts, q).points.reduce((sum, p) => sum + p.value, 0)).toBe(overall);
  });
});
