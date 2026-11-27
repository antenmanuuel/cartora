import type { CurrencyCode, MinorUnits } from './types';

const formatters = new Map<string, Intl.NumberFormat>();

function formatterFor(currency: CurrencyCode, locale: string) {
  const key = `${locale}:${currency}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, { style: 'currency', currency });
    formatters.set(key, f);
  }
  return f;
}

export function minorUnitDigits(currency: CurrencyCode): number {
  return formatterFor(currency, 'en-US').resolvedOptions().maximumFractionDigits ?? 2;
}

export function formatMoney(amount: MinorUnits, currency: CurrencyCode, locale = 'en-US'): string {
  return formatterFor(currency, locale).format(amount / 10 ** minorUnitDigits(currency));
}

// Rounds once per line, as a printed receipt does; qty may be fractional.
export function lineTotal(item: { qty: number; unitPrice: MinorUnits; discount: MinorUnits }): MinorUnits {
  return Math.round(item.qty * item.unitPrice) - item.discount;
}
