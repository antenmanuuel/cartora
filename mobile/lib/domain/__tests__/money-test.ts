import { formatMoney, lineTotal, minorUnitDigits } from '../money';

describe('minorUnitDigits', () => {
  test.each([
    ['USD', 2],
    ['EUR', 2],
    ['JPY', 0],
    ['KWD', 3],
  ])('%s has %i decimal places', (currency, digits) => {
    expect(minorUnitDigits(currency)).toBe(digits);
  });
});

describe('formatMoney', () => {
  test('formats minor units using the currency’s decimal places', () => {
    expect(formatMoney(3175, 'USD')).toBe('$31.75');
    expect(formatMoney(1200, 'JPY')).toBe('¥1,200');
    expect(formatMoney(-499, 'USD')).toBe('-$4.99');
  });

  test('respects the locale', () => {
    expect(formatMoney(123456, 'EUR', 'de-DE')).toBe('1.234,56\u00A0€');
  });
});

describe('lineTotal', () => {
  test('multiplies quantity by unit price and subtracts the discount', () => {
    expect(lineTotal({ qty: 2, unitPrice: 199, discount: 60 })).toBe(338);
  });

  test('rounds fractional quantities to a whole minor unit once', () => {
    expect(lineTotal({ qty: 11.37, unitPrice: 489, discount: 0 })).toBe(5560);
  });

  test('keeps returns negative', () => {
    expect(lineTotal({ qty: -1, unitPrice: 599, discount: 0 })).toBe(-599);
  });

  test('stays an integer where float math would drift', () => {
    const total = [10, 20].reduce((sum, cents) => sum + lineTotal({ qty: 1, unitPrice: cents, discount: 0 }), 0);
    expect(total).toBe(30);
    expect(0.1 + 0.2).not.toBe(0.3);
  });
});
