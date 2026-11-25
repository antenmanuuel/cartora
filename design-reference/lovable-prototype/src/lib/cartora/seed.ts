import type { Budget, Category, LineItem, Merchant, MerchantKind, Product, Receipt, ShoppingList } from "./types";
import { DAY, round2 } from "./format";

/** Deterministic PRNG so the synthetic dataset is identical on every seed. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const M = (id: string, name: string, kind: MerchantKind, locations: string[]): Merchant => ({ id, name, kind, locations });
export const SEED_MERCHANTS: Merchant[] = [
  M("m_costco", "Costco", "Warehouse club", ["Costco · Mountain View", "Costco · San Jose"]),
  M("m_walmart", "Walmart", "Supermarket", ["Walmart · Sunnyvale"]),
  M("m_target", "Target", "Supermarket", ["Target · Santa Clara", "Target · Cupertino"]),
  M("m_tj", "Trader Joe's", "Grocery", ["Trader Joe's · Palo Alto"]),
  M("m_aldi", "Aldi", "Grocery", ["Aldi · Milpitas"]),
  M("m_green", "Green Valley Market", "Grocery", ["Green Valley Market · Main St"]),
  M("m_patel", "Patel Brothers", "Indian grocery", ["Patel Brothers · Fremont"]),
  M("m_bluebird", "Bluebird Café", "Café", ["Bluebird Café · Castro St"]),
  M("m_osteria", "Osteria Lume", "Restaurant", ["Osteria Lume · Downtown"]),
  M("m_cvs", "CVS Pharmacy", "Pharmacy", ["CVS · El Camino"]),
  M("m_shell", "Shell", "Gas station", ["Shell · Lawrence Expy"]),
  M("m_uniqlo", "Uniqlo", "Clothing", ["Uniqlo · Valley Fair"]),
];

type P = [string, string, Category, number, string?, string?, Product["tags"]?];
const RAW: P[] = [
  ["p_milk", "Whole milk", "Dairy", 4.29, "1 gal", "Clover", ["dairy"]],
  ["p_eggs", "Eggs, 24 ct", "Dairy", 7.49, "24 ct", "Vital Farms", ["protein"]],
  ["p_yogurt", "Greek yogurt", "Dairy", 5.99, "32 oz", "Fage", ["dairy", "protein"]],
  ["p_cheddar", "Sharp cheddar", "Dairy", 6.49, "16 oz", "Tillamook", ["dairy"]],
  ["p_butter", "Unsalted butter", "Dairy", 5.29, "4 sticks", "Kerrygold", ["dairy"]],
  ["p_chicken", "Chicken breast", "Meat", 19.99, "3 lb", undefined, ["protein"]],
  ["p_beef", "Ground beef 85%", "Meat", 9.99, "2 lb", undefined, ["protein"]],
  ["p_salmon", "Atlantic salmon", "Meat", 16.49, "1.5 lb", undefined, ["protein"]],
  ["p_turkey", "Sliced turkey", "Meat", 6.99, "12 oz", undefined, ["protein"]],
  ["p_bananas", "Bananas", "Produce", 1.99, "bunch", undefined, ["vegan"]],
  ["p_avocado", "Avocados, 5 ct", "Produce", 6.99, "5 ct", undefined, ["vegan"]],
  ["p_spinach", "Baby spinach", "Produce", 4.49, "16 oz", undefined, ["vegan"]],
  ["p_veg", "Mixed vegetables", "Produce", 8.49, "4 lb", undefined, ["vegan"]],
  ["p_apples", "Honeycrisp apples", "Produce", 5.99, "3 lb", undefined, ["vegan"]],
  ["p_tomato", "Roma tomatoes", "Produce", 2.99, "2 lb", undefined, ["vegan"]],
  ["p_onion", "Yellow onions", "Produce", 3.49, "3 lb", undefined, ["vegan"]],
  ["p_berries", "Strawberries", "Produce", 4.99, "1 lb", undefined, ["vegan"]],
  ["p_bread", "Sourdough bread", "Groceries", 4.99, "24 oz", undefined, ["vegan"]],
  ["p_rice", "Basmati rice", "Groceries", 18.99, "10 lb", "Royal", ["vegan"]],
  ["p_pasta", "Penne pasta", "Groceries", 2.49, "16 oz", "Barilla", ["vegan"]],
  ["p_oats", "Rolled oats", "Groceries", 6.99, "5 lb", "Bob's Red Mill", ["vegan"]],
  ["p_pb", "Peanut butter", "Groceries", 5.49, "28 oz", undefined, ["vegan", "protein"]],
  ["p_olive", "Olive oil", "Groceries", 14.99, "1 L", "Kirkland"],
  ["p_cereal", "Granola cereal", "Groceries", 5.79, "16 oz"],
  ["p_dal", "Toor dal", "Groceries", 7.99, "4 lb", "Deep", ["vegan", "protein"]],
  ["p_atta", "Whole wheat atta", "Groceries", 12.99, "10 lb", "Aashirvaad", ["vegan"]],
  ["p_paneer", "Paneer", "Dairy", 6.49, "14 oz", "Nanak", ["dairy", "protein"]],
  ["p_ghee", "Ghee", "Dairy", 11.99, "16 oz", "Amul", ["dairy"]],
  ["p_masala", "Garam masala", "Groceries", 3.99, "3.5 oz", "MDH", ["vegan"]],
  ["p_chips", "Tortilla chips", "Groceries", 3.99, "13 oz", undefined, ["snack", "vegan"]],
  ["p_almonds", "Almonds", "Groceries", 9.99, "1.5 lb", undefined, ["snack", "protein", "vegan"]],
  ["p_coffee", "Ground coffee", "Beverages", 12.99, "32 oz", "Peet's"],
  ["p_sparkling", "Sparkling water 12pk", "Beverages", 5.49, "12 ct", "La Croix"],
  ["p_oj", "Orange juice", "Beverages", 4.79, "52 oz", "Tropicana"],
  ["p_latte", "Oat latte", "Dining", 5.75],
  ["p_croissant", "Butter croissant", "Dining", 4.25],
  ["p_coldbrew", "Cold brew", "Dining", 4.95],
  ["p_pizza", "Margherita pizza", "Dining", 19.0],
  ["p_pastadish", "Cacio e pepe", "Dining", 22.0],
  ["p_wine", "Glass of wine", "Dining", 13.0],
  ["p_tp", "Toilet paper 24ct", "Household", 23.99, "24 ct", "Kirkland"],
  ["p_detergent", "Laundry detergent", "Household", 17.99, "146 oz", "Tide"],
  ["p_dish", "Dish soap", "Household", 3.99, "28 oz", "Dawn"],
  ["p_paper", "Paper towels", "Household", 19.99, "12 rolls", "Bounty"],
  ["p_trash", "Trash bags", "Household", 12.49, "90 ct", "Glad"],
  ["p_toothpaste", "Toothpaste", "Personal care", 4.49, "2 pk", "Colgate"],
  ["p_shampoo", "Shampoo", "Personal care", 8.99, "13 oz", "Pantene"],
  ["p_deo", "Deodorant", "Personal care", 6.49, undefined, "Native"],
  ["p_vitamins", "Multivitamin", "Pharmacy", 14.99, "120 ct", "Nature Made"],
  ["p_ibuprofen", "Ibuprofen", "Pharmacy", 9.99, "200 ct", "Advil"],
  ["p_allergy", "Allergy relief", "Pharmacy", 18.99, "70 ct", "Zyrtec"],
  ["p_fuel", "Regular unleaded", "Transportation", 4.89, "per gal"],
  ["p_carwash", "Car wash", "Transportation", 12.0],
  ["p_cable", "USB-C cable", "Electronics", 14.99, undefined, "Anker"],
  ["p_batteries", "AA batteries", "Electronics", 11.99, "20 pk", "Duracell"],
  ["p_tee", "Supima cotton tee", "Other", 19.9],
  ["p_socks", "Socks 3-pack", "Other", 14.9],
];
export const SEED_PRODUCTS: Product[] = RAW.map(([id, name, category, , size, brand, tags]) => ({
  id, name, category, ...(size ? { size } : {}), ...(brand ? { brand } : {}), ...(tags ? { tags } : {}),
}));
const BASE: Record<string, number> = Object.fromEntries(RAW.map((r) => [r[0], r[3]]));

/** Which products each merchant sells, and how many lines a trip typically has. */
const POOLS: Record<string, { items: string[]; lines: [number, number]; every: number; tax: number; tip?: boolean }> = {
  m_costco: { items: ["p_chicken", "p_eggs", "p_rice", "p_avocado", "p_veg", "p_olive", "p_tp", "p_paper", "p_detergent", "p_almonds", "p_coffee", "p_salmon", "p_berries", "p_milk", "p_sparkling", "p_vitamins", "p_batteries", "p_bananas"], lines: [6, 11], every: 12, tax: 0.0925 },
  m_walmart: { items: ["p_milk", "p_bread", "p_pasta", "p_cereal", "p_dish", "p_trash", "p_toothpaste", "p_shampoo", "p_chips", "p_oj", "p_beef", "p_tomato", "p_onion", "p_cable"], lines: [4, 8], every: 18, tax: 0.0925 },
  m_target: { items: ["p_yogurt", "p_berries", "p_deo", "p_shampoo", "p_sparkling", "p_cereal", "p_paper", "p_cable", "p_batteries", "p_apples", "p_cheddar"], lines: [3, 7], every: 21, tax: 0.0925 },
  m_tj: { items: ["p_bananas", "p_spinach", "p_bread", "p_yogurt", "p_cheddar", "p_butter", "p_turkey", "p_apples", "p_berries", "p_oats", "p_pb", "p_chips", "p_tomato", "p_eggs"], lines: [5, 10], every: 8, tax: 0.0 },
  m_aldi: { items: ["p_milk", "p_eggs", "p_bread", "p_bananas", "p_pasta", "p_onion", "p_tomato", "p_oj", "p_chips"], lines: [4, 8], every: 20, tax: 0 },
  m_green: { items: ["p_bananas", "p_apples", "p_spinach", "p_avocado", "p_tomato", "p_milk", "p_bread", "p_eggs", "p_berries"], lines: [3, 6], every: 10, tax: 0 },
  m_patel: { items: ["p_rice", "p_dal", "p_atta", "p_paneer", "p_ghee", "p_masala", "p_onion", "p_tomato", "p_yogurt"], lines: [3, 7], every: 26, tax: 0 },
  m_bluebird: { items: ["p_latte", "p_croissant", "p_coldbrew"], lines: [1, 3], every: 5, tax: 0.0925 },
  m_osteria: { items: ["p_pizza", "p_pastadish", "p_wine"], lines: [2, 4], every: 22, tax: 0.0925, tip: true },
  m_cvs: { items: ["p_vitamins", "p_ibuprofen", "p_allergy", "p_toothpaste", "p_deo"], lines: [1, 3], every: 30, tax: 0.0925 },
  m_shell: { items: ["p_fuel", "p_carwash"], lines: [1, 1], every: 9, tax: 0 },
  m_uniqlo: { items: ["p_tee", "p_socks"], lines: [1, 3], every: 60, tax: 0.0925 },
};

export function buildSeed(now = Date.now()) {
  const r = rng(42);
  const products = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
  const receipts: Receipt[] = [];
  const start = now - 182 * DAY;
  let n = 0;
  for (const m of SEED_MERCHANTS) {
    const pool = POOLS[m.id]!;
    let t = start + r() * pool.every * DAY;
    while (t < now - DAY * 0.5) {
      const d = new Date(t);
      d.setHours(9 + Math.floor(r() * 11), Math.floor(r() * 60));
      const months = (t - start) / (30 * DAY); // drives price drift
      const count = pool.lines[0] + Math.floor(r() * (pool.lines[1] - pool.lines[0] + 1));
      const chosen = [...pool.items].sort(() => r() - 0.5).slice(0, count);
      // ensure staples recur
      if (pool.items.includes("p_milk") && !chosen.includes("p_milk") && r() < 0.6) chosen.push("p_milk");
      if (pool.items.includes("p_eggs") && !chosen.includes("p_eggs") && r() < 0.5) chosen.push("p_eggs");
      const items: LineItem[] = chosen.map((pid, i) => {
        const p = products.get(pid)!;
        const drift = ["p_eggs", "p_coffee", "p_olive", "p_beef", "p_butter"].includes(pid) ? 1 + 0.03 * months
          : ["p_avocado", "p_berries", "p_salmon", "p_fuel"].includes(pid) ? 1 - 0.02 * months : 1;
        const merchantAdj = m.id === "m_aldi" ? 0.88 : m.id === "m_costco" ? 0.95 : m.id === "m_target" ? 1.06 : m.id === "m_green" ? 1.1 : 1;
        const unit = round2(BASE[pid]! * drift * merchantAdj * (0.97 + r() * 0.06));
        const qty = pid === "p_fuel" ? round2(9 + r() * 5) : r() < 0.15 ? 2 : 1;
        const discount = r() < 0.12 ? round2(unit * qty * 0.15) : 0;
        return { id: `li_${n}_${i}`, productId: pid, name: p.name, category: p.category, qty, unitPrice: unit, discount };
      });
      const sub = items.reduce((s, it) => s + it.qty * it.unitPrice - it.discount, 0);
      const taxable = items.filter((it) => !["Produce", "Dairy", "Meat", "Groceries", "Beverages", "Pharmacy"].includes(it.category) || pool.tax > 0 && m.kind === "Café" || m.kind === "Restaurant")
        .reduce((s, it) => s + it.qty * it.unitPrice - it.discount, 0);
      receipts.push({
        id: `r_${String(n).padStart(3, "0")}`,
        merchantId: m.id,
        location: m.locations[Math.floor(r() * m.locations.length)]!,
        date: d.toISOString(),
        currency: "USD",
        items,
        tax: round2(taxable * pool.tax),
        tip: pool.tip ? round2(sub * 0.18) : 0,
      });
      n++;
      t += pool.every * DAY * (0.7 + r() * 0.6);
    }
  }
  // Two refunds
  const refundOf = receipts.find((x) => x.merchantId === "m_target");
  if (refundOf) {
    const it = refundOf.items[0]!;
    receipts.push({ id: "r_ref1", merchantId: "m_target", location: refundOf.location, date: new Date(new Date(refundOf.date).getTime() + 3 * DAY).toISOString(), currency: "USD", isRefund: true, tax: 0, tip: 0, note: "Return", items: [{ ...it, id: "li_ref1", qty: -1, discount: 0 }] });
  }
  const refund2 = receipts.find((x) => x.merchantId === "m_walmart");
  if (refund2) {
    const it = refund2.items[0]!;
    receipts.push({ id: "r_ref2", merchantId: "m_walmart", location: refund2.location, date: new Date(new Date(refund2.date).getTime() + 5 * DAY).toISOString(), currency: "USD", isRefund: true, tax: 0, tip: 0, note: "Return", items: [{ ...it, id: "li_ref2", qty: -1, discount: 0 }] });
  }
  receipts.sort((a, b) => b.date.localeCompare(a.date));

  const budgets: Budget[] = [
    { id: "b_all", label: "Monthly budget", kind: "overall", amount: 1400 },
    { id: "b_groc", label: "Groceries", kind: "category", target: "Groceries", amount: 250 },
    { id: "b_house", label: "Household", kind: "category", target: "Household", amount: 120 },
    { id: "b_pc", label: "Personal care", kind: "category", target: "Personal care", amount: 60 },
    { id: "b_costco", label: "Costco", kind: "merchant", target: "m_costco", amount: 400 },
  ];
  const lists: ShoppingList[] = [
    {
      id: "l_weekly", name: "Weekly groceries", source: "manual", status: "active", budget: 120, createdAt: new Date(now - 2 * DAY).toISOString(),
      items: [
        { id: "i1", productId: "p_milk", name: "Whole milk", qty: 1, price: 4.29, merchant: "Trader Joe's", category: "Dairy", checked: false },
        { id: "i2", productId: "p_bananas", name: "Bananas", qty: 2, price: 1.99, merchant: "Trader Joe's", category: "Produce", checked: true },
        { id: "i3", productId: "p_spinach", name: "Baby spinach", qty: 1, price: 4.49, merchant: "Trader Joe's", category: "Produce", checked: false },
        { id: "i4", productId: "p_chicken", name: "Chicken breast", qty: 1, price: 19.99, merchant: "Costco", category: "Meat", checked: false },
        { id: "i5", productId: "p_bread", name: "Sourdough bread", qty: 1, price: 4.99, merchant: "Trader Joe's", category: "Groceries", checked: false },
      ],
    },
    {
      id: "l_patel", name: "Patel Brothers run", source: "ai", status: "active", createdAt: new Date(now - 6 * DAY).toISOString(),
      items: [
        { id: "j1", productId: "p_dal", name: "Toor dal", qty: 1, price: 7.99, merchant: "Patel Brothers", category: "Groceries", checked: false },
        { id: "j2", productId: "p_paneer", name: "Paneer", qty: 2, price: 6.49, merchant: "Patel Brothers", category: "Dairy", checked: false },
        { id: "j3", productId: "p_masala", name: "Garam masala", qty: 1, price: 3.99, merchant: "Patel Brothers", category: "Groceries", checked: false },
      ],
    },
    {
      id: "l_done", name: "Costco stock-up", source: "manual", status: "completed", createdAt: new Date(now - 20 * DAY).toISOString(),
      items: [
        { id: "k1", productId: "p_tp", name: "Toilet paper 24ct", qty: 1, price: 23.99, merchant: "Costco", category: "Household", checked: true },
        { id: "k2", productId: "p_olive", name: "Olive oil", qty: 1, price: 14.99, merchant: "Costco", category: "Groceries", checked: true },
      ],
    },
  ];
  return { merchants: SEED_MERCHANTS, products: SEED_PRODUCTS, receipts, budgets, lists };
}
