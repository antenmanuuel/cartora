/** SIMULATED OCR — no real text recognition is performed. Returns sample extractions. */
import type { Category, LineItem, MerchantKind } from "./types";
import { uid } from "./format";

export interface OcrDraft {
  merchantName: string;
  merchantKind: MerchantKind;
  location: string;
  date: string;
  currency: string;
  items: (LineItem & { uncertain?: boolean })[];
  tax: number;
  tip: number;
  confidence: number;
}

const li = (name: string, category: Category, qty: number, unitPrice: number, discount = 0, uncertain = false) =>
  ({ id: uid("li"), name, category, qty, unitPrice, discount, uncertain });

const SAMPLES: (() => Omit<OcrDraft, "date">)[] = [
  () => ({ merchantName: "Sunrise Halal Mkt", merchantKind: "Grocery", location: "Sunrise Halal Market · Fremont Blvd", currency: "USD", confidence: 0.82, tax: 0, tip: 0,
    items: [li("Chicken breast", "Meat", 1, 15.49), li("Basmati rice", "Groceries", 1, 17.99), li("Pita bread", "Groceries", 2, 2.99, 0, true), li("Hummus", "Groceries", 1, 4.49), li("Roma tomatoes", "Produce", 1, 2.49), li("Yellow onions", "Produce", 1, 2.99)] }),
  () => ({ merchantName: "Kumo Ramen House", merchantKind: "Restaurant", location: "Kumo Ramen · 5th Ave", currency: "USD", confidence: 0.9, tax: 3.52, tip: 7.2,
    items: [li("Tonkotsu ramen", "Dining", 1, 17.5), li("Gyoza", "Dining", 1, 8.5), li("Iced green tea", "Dining", 2, 3.5)] }),
  () => ({ merchantName: "Trader Joe's", merchantKind: "Grocery", location: "Trader Joe's · Palo Alto", currency: "USD", confidence: 0.95, tax: 0, tip: 0,
    items: [li("Bananas", "Produce", 2, 1.99), li("Greek yogurt", "Dairy", 1, 5.99), li("Eggs, 24 ct", "Dairy", 1, 7.79), li("Baby spinach", "Produce", 1, 4.49), li("Sourdough bread", "Groceries", 1, 4.99, 0.5)] }),
];
let i = 0;
export function simulateOcr(): OcrDraft {
  const s = SAMPLES[i++ % SAMPLES.length]!();
  return { ...s, date: new Date().toISOString() };
}
export const OCR_STAGES = ["Reading receipt", "Identifying merchant", "Extracting products", "Categorizing items", "Validating totals"];
