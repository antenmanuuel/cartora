import { DAY_MS } from '../domain/analytics';
import { lineTotal } from '../domain/money';
import type {
  Budget,
  Category,
  CurrencyCode,
  LineItem,
  Merchant,
  MerchantKind,
  Product,
  ProductTag,
  Receipt,
  ShoppingList,
} from '../domain/types';

// Synthetic demo data. Merchant names are development examples only.

function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// Fisher–Yates: unlike sort(() => r() - 0.5), the result doesn't depend on the JS engine.
function shuffle<T>(items: T[], r: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const merchant = (id: string, name: string, kind: MerchantKind, locations: string[]): Merchant => ({
  id,
  name,
  kind,
  locations,
});

export const SEED_MERCHANTS: Merchant[] = [
  merchant('m_costco', 'Costco', 'Warehouse club', ['Costco · Mountain View', 'Costco · San Jose']),
  merchant('m_walmart', 'Walmart', 'Supermarket', ['Walmart · Sunnyvale']),
  merchant('m_target', 'Target', 'Supermarket', ['Target · Santa Clara', 'Target · Cupertino']),
  merchant('m_tj', "Trader Joe's", 'Grocery', ["Trader Joe's · Palo Alto"]),
  merchant('m_aldi', 'Aldi', 'Grocery', ['Aldi · Milpitas']),
  merchant('m_green', 'Green Valley Market', 'Grocery', ['Green Valley Market · Main St']),
  merchant('m_patel', 'Patel Brothers', 'Indian grocery', ['Patel Brothers · Fremont']),
  merchant('m_bluebird', 'Bluebird Café', 'Café', ['Bluebird Café · Castro St']),
  merchant('m_osteria', 'Osteria Lume', 'Restaurant', ['Osteria Lume · Downtown']),
  merchant('m_cvs', 'CVS Pharmacy', 'Pharmacy', ['CVS · El Camino']),
  merchant('m_shell', 'Shell', 'Gas station', ['Shell · Lawrence Expy']),
  merchant('m_uniqlo', 'Uniqlo', 'Clothing', ['Uniqlo · Valley Fair']),
  merchant('m_monoprix', 'Monoprix', 'International retailer', ['Monoprix · Paris 11e']),
  merchant('m_zinc', 'Le Petit Zinc', 'Café', ['Le Petit Zinc · Paris 11e']),
];

type ProductRow = [
  id: string,
  name: string,
  category: Category,
  basePrice: number,
  size?: string,
  brand?: string,
  tags?: ProductTag[],
];

const PRODUCT_ROWS: ProductRow[] = [
  ['p_milk', 'Whole milk', 'Dairy', 429, '1 gal', 'Clover', ['dairy']],
  ['p_eggs', 'Eggs, 24 ct', 'Dairy', 749, '24 ct', 'Vital Farms', ['protein']],
  ['p_yogurt', 'Greek yogurt', 'Dairy', 599, '32 oz', 'Fage', ['dairy', 'protein']],
  ['p_cheddar', 'Sharp cheddar', 'Dairy', 649, '16 oz', 'Tillamook', ['dairy']],
  ['p_butter', 'Unsalted butter', 'Dairy', 529, '4 sticks', 'Kerrygold', ['dairy']],
  ['p_chicken', 'Chicken breast', 'Meat', 1999, '3 lb', undefined, ['protein']],
  ['p_beef', 'Ground beef 85%', 'Meat', 999, '2 lb', undefined, ['protein']],
  ['p_salmon', 'Atlantic salmon', 'Meat', 1649, '1.5 lb', undefined, ['protein']],
  ['p_turkey', 'Sliced turkey', 'Meat', 699, '12 oz', undefined, ['protein']],
  ['p_bananas', 'Bananas', 'Produce', 199, 'bunch', undefined, ['vegan']],
  ['p_avocado', 'Avocados, 5 ct', 'Produce', 699, '5 ct', undefined, ['vegan']],
  ['p_spinach', 'Baby spinach', 'Produce', 449, '16 oz', undefined, ['vegan']],
  ['p_veg', 'Mixed vegetables', 'Produce', 849, '4 lb', undefined, ['vegan']],
  ['p_apples', 'Honeycrisp apples', 'Produce', 599, '3 lb', undefined, ['vegan']],
  ['p_tomato', 'Roma tomatoes', 'Produce', 299, '2 lb', undefined, ['vegan']],
  ['p_onion', 'Yellow onions', 'Produce', 349, '3 lb', undefined, ['vegan']],
  ['p_berries', 'Strawberries', 'Produce', 499, '1 lb', undefined, ['vegan']],
  ['p_bread', 'Sourdough bread', 'Groceries', 499, '24 oz', undefined, ['vegan']],
  ['p_rice', 'Basmati rice', 'Groceries', 1899, '10 lb', 'Royal', ['vegan']],
  ['p_pasta', 'Penne pasta', 'Groceries', 249, '16 oz', 'Barilla', ['vegan']],
  ['p_oats', 'Rolled oats', 'Groceries', 699, '5 lb', "Bob's Red Mill", ['vegan']],
  ['p_pb', 'Peanut butter', 'Groceries', 549, '28 oz', undefined, ['vegan', 'protein']],
  ['p_olive', 'Olive oil', 'Groceries', 1499, '1 L', 'Kirkland'],
  ['p_cereal', 'Granola cereal', 'Groceries', 579, '16 oz'],
  ['p_dal', 'Toor dal', 'Groceries', 799, '4 lb', 'Deep', ['vegan', 'protein']],
  ['p_atta', 'Whole wheat atta', 'Groceries', 1299, '10 lb', 'Aashirvaad', ['vegan']],
  ['p_paneer', 'Paneer', 'Dairy', 649, '14 oz', 'Nanak', ['dairy', 'protein']],
  ['p_ghee', 'Ghee', 'Dairy', 1199, '16 oz', 'Amul', ['dairy']],
  ['p_masala', 'Garam masala', 'Groceries', 399, '3.5 oz', 'MDH', ['vegan']],
  ['p_chips', 'Tortilla chips', 'Groceries', 399, '13 oz', undefined, ['snack', 'vegan']],
  ['p_almonds', 'Almonds', 'Groceries', 999, '1.5 lb', undefined, ['snack', 'protein', 'vegan']],
  ['p_coffee', 'Ground coffee', 'Beverages', 1299, '32 oz', "Peet's"],
  ['p_sparkling', 'Sparkling water 12pk', 'Beverages', 549, '12 ct', 'La Croix'],
  ['p_oj', 'Orange juice', 'Beverages', 479, '52 oz', 'Tropicana'],
  ['p_latte', 'Oat latte', 'Dining', 575],
  ['p_croissant', 'Butter croissant', 'Dining', 425],
  ['p_coldbrew', 'Cold brew', 'Dining', 495],
  ['p_pizza', 'Margherita pizza', 'Dining', 1900],
  ['p_pastadish', 'Cacio e pepe', 'Dining', 2200],
  ['p_wine', 'Glass of wine', 'Dining', 1300],
  ['p_tp', 'Toilet paper 24ct', 'Household', 2399, '24 ct', 'Kirkland'],
  ['p_detergent', 'Laundry detergent', 'Household', 1799, '146 oz', 'Tide'],
  ['p_dish', 'Dish soap', 'Household', 399, '28 oz', 'Dawn'],
  ['p_paper', 'Paper towels', 'Household', 1999, '12 rolls', 'Bounty'],
  ['p_trash', 'Trash bags', 'Household', 1249, '90 ct', 'Glad'],
  ['p_toothpaste', 'Toothpaste', 'Personal care', 449, '2 pk', 'Colgate'],
  ['p_shampoo', 'Shampoo', 'Personal care', 899, '13 oz', 'Pantene'],
  ['p_deo', 'Deodorant', 'Personal care', 649, undefined, 'Native'],
  ['p_vitamins', 'Multivitamin', 'Pharmacy', 1499, '120 ct', 'Nature Made'],
  ['p_ibuprofen', 'Ibuprofen', 'Pharmacy', 999, '200 ct', 'Advil'],
  ['p_allergy', 'Allergy relief', 'Pharmacy', 1899, '70 ct', 'Zyrtec'],
  ['p_fuel', 'Regular unleaded', 'Transportation', 489, 'per gal'],
  ['p_carwash', 'Car wash', 'Transportation', 1200],
  ['p_cable', 'USB-C cable', 'Electronics', 1499, undefined, 'Anker'],
  ['p_batteries', 'AA batteries', 'Electronics', 1199, '20 pk', 'Duracell'],
  ['p_tee', 'Supima cotton tee', 'Other', 1990],
  ['p_socks', 'Socks 3-pack', 'Other', 1490],
  ['p_baguette', 'Baguette tradition', 'Groceries', 130],
  ['p_comte', 'Comté 18 mois', 'Dairy', 690, '200 g', undefined, ['dairy']],
  ['p_cafecreme', 'Café crème', 'Dining', 450],
];

export const SEED_PRODUCTS: Product[] = PRODUCT_ROWS.map(([id, name, category, , size, brand, tags]) => ({
  id,
  name,
  category,
  ...(size ? { size } : {}),
  ...(brand ? { brand } : {}),
  ...(tags ? { tags } : {}),
}));

const BASE_PRICE = new Map(PRODUCT_ROWS.map((row) => [row[0], row[3]]));
const PRODUCTS = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));

type Pool = {
  items: string[];
  lines: [min: number, max: number];
  everyDays: number;
  taxRate: number;
  tip?: boolean;
  priceFactor?: number;
};

const POOLS: Record<string, Pool> = {
  m_costco: {
    items: ['p_chicken', 'p_eggs', 'p_rice', 'p_avocado', 'p_veg', 'p_olive', 'p_tp', 'p_paper', 'p_detergent', 'p_almonds', 'p_coffee', 'p_salmon', 'p_berries', 'p_milk', 'p_sparkling', 'p_vitamins', 'p_batteries', 'p_bananas'],
    lines: [6, 11],
    everyDays: 12,
    taxRate: 0.0925,
    priceFactor: 0.95,
  },
  m_walmart: {
    items: ['p_milk', 'p_bread', 'p_pasta', 'p_cereal', 'p_dish', 'p_trash', 'p_toothpaste', 'p_shampoo', 'p_chips', 'p_oj', 'p_beef', 'p_tomato', 'p_onion', 'p_cable'],
    lines: [4, 8],
    everyDays: 18,
    taxRate: 0.0925,
  },
  m_target: {
    items: ['p_yogurt', 'p_berries', 'p_deo', 'p_shampoo', 'p_sparkling', 'p_cereal', 'p_paper', 'p_cable', 'p_batteries', 'p_apples', 'p_cheddar'],
    lines: [3, 7],
    everyDays: 21,
    taxRate: 0.0925,
    priceFactor: 1.06,
  },
  m_tj: {
    items: ['p_bananas', 'p_spinach', 'p_bread', 'p_yogurt', 'p_cheddar', 'p_butter', 'p_turkey', 'p_apples', 'p_berries', 'p_oats', 'p_pb', 'p_chips', 'p_tomato', 'p_eggs'],
    lines: [5, 10],
    everyDays: 8,
    taxRate: 0,
  },
  m_aldi: {
    items: ['p_milk', 'p_eggs', 'p_bread', 'p_bananas', 'p_pasta', 'p_onion', 'p_tomato', 'p_oj', 'p_chips'],
    lines: [4, 8],
    everyDays: 20,
    taxRate: 0,
    priceFactor: 0.88,
  },
  m_green: {
    items: ['p_bananas', 'p_apples', 'p_spinach', 'p_avocado', 'p_tomato', 'p_milk', 'p_bread', 'p_eggs', 'p_berries'],
    lines: [3, 6],
    everyDays: 10,
    taxRate: 0,
    priceFactor: 1.1,
  },
  m_patel: {
    items: ['p_rice', 'p_dal', 'p_atta', 'p_paneer', 'p_ghee', 'p_masala', 'p_onion', 'p_tomato', 'p_yogurt'],
    lines: [3, 7],
    everyDays: 26,
    taxRate: 0,
  },
  m_bluebird: { items: ['p_latte', 'p_croissant', 'p_coldbrew'], lines: [1, 3], everyDays: 5, taxRate: 0.0925 },
  m_osteria: { items: ['p_pizza', 'p_pastadish', 'p_wine'], lines: [2, 4], everyDays: 22, taxRate: 0.0925, tip: true },
  m_cvs: { items: ['p_vitamins', 'p_ibuprofen', 'p_allergy', 'p_toothpaste', 'p_deo'], lines: [1, 3], everyDays: 30, taxRate: 0.0925 },
  m_shell: { items: ['p_fuel', 'p_carwash'], lines: [1, 1], everyDays: 9, taxRate: 0 },
  m_uniqlo: { items: ['p_tee', 'p_socks'], lines: [1, 3], everyDays: 60, taxRate: 0.0925 },
};

const TAX_EXEMPT: Category[] = ['Produce', 'Dairy', 'Meat', 'Groceries', 'Beverages', 'Pharmacy'];
const RISING = ['p_eggs', 'p_coffee', 'p_olive', 'p_beef', 'p_butter'];
const FALLING = ['p_avocado', 'p_berries', 'p_salmon', 'p_fuel'];

const isTaxable = (item: LineItem, kind: MerchantKind) =>
  kind === 'Restaurant' || kind === 'Café' || !TAX_EXEMPT.includes(item.category);

const sumLines = (items: LineItem[]) => items.reduce((sum, item) => sum + lineTotal(item), 0);

const productLine = (id: string, productId: string, qty: number, unitPrice: number, discount = 0): LineItem => {
  const product = PRODUCTS.get(productId)!;
  return { id, productId, name: product.name, category: product.category, qty, unitPrice, discount };
};

export type SeedData = {
  merchants: Merchant[];
  products: Product[];
  receipts: Receipt[];
  budgets: Budget[];
  lists: ShoppingList[];
};

export function buildSeed(now = Date.now()): SeedData {
  const r = random(42);
  const receipts: Receipt[] = [];
  const start = now - 182 * DAY_MS;
  let n = 0;

  for (const m of SEED_MERCHANTS) {
    const pool = POOLS[m.id];
    if (!pool) continue;
    let t = start + r() * pool.everyDays * DAY_MS;

    while (t < now - DAY_MS / 2) {
      const d = new Date(t);
      d.setHours(9 + Math.floor(r() * 11), Math.floor(r() * 60));
      const months = (t - start) / (30 * DAY_MS);
      const count = pool.lines[0] + Math.floor(r() * (pool.lines[1] - pool.lines[0] + 1));
      const chosen = shuffle(pool.items, r).slice(0, count);
      if (pool.items.includes('p_milk') && !chosen.includes('p_milk') && r() < 0.6) chosen.push('p_milk');
      if (pool.items.includes('p_eggs') && !chosen.includes('p_eggs') && r() < 0.5) chosen.push('p_eggs');

      const items = chosen.map((productId, i) => {
        const drift = RISING.includes(productId) ? 1 + 0.03 * months : FALLING.includes(productId) ? 1 - 0.02 * months : 1;
        const unitPrice = Math.round(BASE_PRICE.get(productId)! * drift * (pool.priceFactor ?? 1) * (0.97 + r() * 0.06));
        const qty = productId === 'p_fuel' ? Math.round((9 + r() * 5) * 100) / 100 : r() < 0.15 ? 2 : 1;
        const discount = r() < 0.12 ? Math.round(unitPrice * qty * 0.15) : 0;
        return productLine(`li_${n}_${i}`, productId, qty, unitPrice, discount);
      });

      const taxable = sumLines(items.filter((item) => isTaxable(item, m.kind)));
      receipts.push({
        id: `r_${String(n).padStart(3, '0')}`,
        merchantId: m.id,
        location: m.locations[Math.floor(r() * m.locations.length)]!,
        date: d.toISOString(),
        currency: 'USD',
        items,
        tax: Math.round(taxable * pool.taxRate),
        tip: pool.tip ? Math.round(sumLines(items) * 0.18) : 0,
      });
      n++;
      t += pool.everyDays * DAY_MS * (0.7 + r() * 0.6);
    }
  }

  receipts.push(...parisTrip(now), ...refunds(receipts));
  receipts.sort((a, b) => b.date.localeCompare(a.date));

  return { merchants: SEED_MERCHANTS, products: SEED_PRODUCTS, receipts, budgets: BUDGETS, lists: seedLists(now) };
}

// French prices include VAT, so tax is 0.
function parisTrip(now: number): Receipt[] {
  const day = (daysAgo: number, hour: number) => {
    const d = new Date(now - daysAgo * DAY_MS);
    d.setHours(hour, 15, 0, 0);
    return d.toISOString();
  };
  const eur = (id: string, merchantId: string, location: string, date: string, items: LineItem[]): Receipt => ({
    id,
    merchantId,
    location,
    date,
    currency: 'EUR' as CurrencyCode,
    items,
    tax: 0,
    tip: 0,
  });
  return [
    eur('r_eur1', 'm_monoprix', 'Monoprix · Paris 11e', day(41, 18), [
      productLine('li_eur1_0', 'p_baguette', 2, 130),
      productLine('li_eur1_1', 'p_comte', 1, 690),
      productLine('li_eur1_2', 'p_sparkling', 1, 389),
    ]),
    eur('r_eur2', 'm_zinc', 'Le Petit Zinc · Paris 11e', day(40, 9), [
      productLine('li_eur2_0', 'p_cafecreme', 2, 450),
      productLine('li_eur2_1', 'p_croissant', 2, 160),
    ]),
    eur('r_eur3', 'm_monoprix', 'Monoprix · Paris 11e', day(38, 19), [
      productLine('li_eur3_0', 'p_baguette', 1, 135),
      productLine('li_eur3_1', 'p_comte', 1, 690, 69),
    ]),
  ];
}

function refunds(receipts: Receipt[]): Receipt[] {
  return [
    { merchantId: 'm_target', id: 'r_ref1', daysLater: 3 },
    { merchantId: 'm_walmart', id: 'r_ref2', daysLater: 5 },
  ].flatMap(({ merchantId, id, daysLater }) => {
    const original = receipts.find((x) => x.merchantId === merchantId);
    if (!original) return [];
    const item = original.items[0]!;
    return [
      {
        id,
        merchantId,
        location: original.location,
        date: new Date(new Date(original.date).getTime() + daysLater * DAY_MS).toISOString(),
        currency: original.currency,
        isRefund: true,
        note: 'Return',
        tax: 0,
        tip: 0,
        items: [{ ...item, id: `li_${id}`, qty: -1, discount: 0 }],
      },
    ];
  });
}

const BUDGETS: Budget[] = [
  { id: 'b_all', label: 'Monthly budget', kind: 'overall', currency: 'USD', amount: 140000 },
  { id: 'b_groc', label: 'Groceries', kind: 'category', target: 'Groceries', currency: 'USD', amount: 25000 },
  { id: 'b_house', label: 'Household', kind: 'category', target: 'Household', currency: 'USD', amount: 12000 },
  { id: 'b_pc', label: 'Personal care', kind: 'category', target: 'Personal care', currency: 'USD', amount: 6000 },
  { id: 'b_costco', label: 'Costco', kind: 'merchant', target: 'm_costco', currency: 'USD', amount: 40000 },
];

function seedLists(now: number): ShoppingList[] {
  const item = (id: string, productId: string, qty: number, estimatedPrice: number, merchant: string, checked = false) => ({
    id,
    productId,
    name: PRODUCTS.get(productId)!.name,
    category: PRODUCTS.get(productId)!.category,
    qty,
    estimatedPrice,
    merchant,
    checked,
  });
  return [
    {
      id: 'l_weekly',
      name: 'Weekly groceries',
      source: 'manual',
      status: 'active',
      currency: 'USD',
      budget: 12000,
      createdAt: new Date(now - 2 * DAY_MS).toISOString(),
      items: [
        item('i1', 'p_milk', 1, 429, "Trader Joe's"),
        item('i2', 'p_bananas', 2, 199, "Trader Joe's", true),
        item('i3', 'p_spinach', 1, 449, "Trader Joe's"),
        item('i4', 'p_chicken', 1, 1999, 'Costco'),
        item('i5', 'p_bread', 1, 499, "Trader Joe's"),
      ],
    },
    {
      id: 'l_patel',
      name: 'Patel Brothers run',
      source: 'ai',
      status: 'active',
      currency: 'USD',
      createdAt: new Date(now - 6 * DAY_MS).toISOString(),
      items: [
        item('j1', 'p_dal', 1, 799, 'Patel Brothers'),
        item('j2', 'p_paneer', 2, 649, 'Patel Brothers'),
        item('j3', 'p_masala', 1, 399, 'Patel Brothers'),
      ],
    },
    {
      id: 'l_done',
      name: 'Costco stock-up',
      source: 'manual',
      status: 'completed',
      currency: 'USD',
      createdAt: new Date(now - 20 * DAY_MS).toISOString(),
      items: [item('k1', 'p_tp', 1, 2399, 'Costco', true), item('k2', 'p_olive', 1, 1499, 'Costco', true)],
    },
  ];
}
