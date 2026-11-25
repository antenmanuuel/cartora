import { useMemo } from "react";
import { useStore } from "./store";
import { productStats } from "./analytics";

export const useMerchant = (id?: string) => useStore((s) => s.merchants.find((m) => m.id === id));
export function useProductStats() {
  const receipts = useStore((s) => s.receipts);
  const products = useStore((s) => s.products);
  return useMemo(() => productStats(receipts, products), [receipts, products]);
}
export function useMerchantName() {
  const merchants = useStore((s) => s.merchants);
  return (id: string) => merchants.find((m) => m.id === id)?.name ?? "Unknown";
}
