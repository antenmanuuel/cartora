import { useMemo } from 'react';

import { productStats } from '../domain/analytics';

import { useDataStore } from './data-store';

export function useProductStats() {
  const receipts = useDataStore((s) => s.receipts);
  const products = useDataStore((s) => s.products);
  const currency = useDataStore((s) => s.profile.currency);
  return useMemo(() => productStats(receipts, products, { currency }), [receipts, products, currency]);
}

export function useMerchantNames() {
  const merchants = useDataStore((s) => s.merchants);
  return useMemo(() => new Map(merchants.map((m) => [m.id, m.name])), [merchants]);
}
