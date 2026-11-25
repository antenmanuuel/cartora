import { describe, expect, it } from "vitest";
import { buildSeed } from "@/lib/cartora/seed";
import { subtotal, total } from "@/lib/cartora/analytics";

describe("synthetic data", () => {
  const d = buildSeed(new Date("2026-11-25").getTime());
  it("has at least 60 receipts and 50 products", () => {
    expect(d.receipts.length).toBeGreaterThanOrEqual(60);
    expect(d.products.length).toBeGreaterThanOrEqual(50);
  });
  it("receipt totals reconcile to subtotal + tax + tip", () => {
    for (const r of d.receipts) expect(total(r)).toBeCloseTo(subtotal(r) + r.tax + r.tip, 2);
  });
});
