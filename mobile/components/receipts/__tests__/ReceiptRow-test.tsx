import { render, screen } from '@testing-library/react-native';

import type { Receipt } from '@/lib/domain/types';

import { ReceiptRow, itemCount, receiptSubtitle } from '../ReceiptRow';

const receipt = (overrides: Partial<Receipt> = {}): Receipt => ({
  id: 'r1',
  merchantId: 'm1',
  location: 'Shop',
  date: new Date(2026, 10, 25, 10).toISOString(),
  currency: 'USD',
  items: [
    { id: 'a', name: 'Milk', category: 'Dairy', qty: 1, unitPrice: 429, discount: 0 },
    { id: 'b', name: 'Eggs', category: 'Dairy', qty: 2, unitPrice: 300, discount: 0 },
  ],
  tax: 0,
  tip: 0,
  ...overrides,
});

describe('itemCount', () => {
  test('adds whole quantities and counts fractional ones once', () => {
    expect(itemCount(receipt())).toBe(3);
    expect(
      itemCount(receipt({ items: [{ id: 'f', name: 'Fuel', category: 'Transportation', qty: 11.37, unitPrice: 489, discount: 0 }] })),
    ).toBe(1);
  });
});

describe('receiptSubtitle', () => {
  test('shows date and item count, and flags refunds', () => {
    expect(receiptSubtitle(receipt())).toBe('Wed, Nov 25 · 3 items');
    expect(receiptSubtitle(receipt({ isRefund: true, items: [receipt().items[0]!] }))).toBe('Wed, Nov 25 · 1 item · Refund');
  });
});

test('<ReceiptRow /> shows the total in the receipt’s own currency', async () => {
  await render(<ReceiptRow receipt={receipt({ currency: 'EUR' })} merchantName="Monoprix" />);

  expect(screen.getByText('Monoprix')).toBeOnTheScreen();
  expect(screen.getByText('€10.29')).toBeOnTheScreen();
});
