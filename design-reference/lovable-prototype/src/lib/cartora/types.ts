export type Category =
  | "Groceries" | "Produce" | "Dairy" | "Meat" | "Beverages" | "Household"
  | "Personal care" | "Pharmacy" | "Electronics" | "Dining" | "Transportation" | "Other";

export const CATEGORIES: Category[] = [
  "Groceries", "Produce", "Dairy", "Meat", "Beverages", "Household",
  "Personal care", "Pharmacy", "Electronics", "Dining", "Transportation", "Other",
];

export type MerchantKind =
  | "Warehouse club" | "Supermarket" | "Grocery" | "Indian grocery" | "Café" | "Restaurant"
  | "Pharmacy" | "Gas station" | "Clothing" | "International retailer" | "Store";

export interface Merchant {
  id: string;
  name: string;
  kind: MerchantKind;
  locations: string[];
  /** true when created via the scan workflow */
  addedByScan?: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand?: string;
  category: Category;
  size?: string;
  tags?: ("protein" | "dairy" | "vegan" | "snack")[];
}

export interface LineItem {
  id: string;
  productId?: string;
  name: string;
  category: Category;
  qty: number;
  unitPrice: number;
  discount: number; // positive amount subtracted from line
}

export interface Receipt {
  id: string;
  merchantId: string;
  location: string;
  date: string; // ISO datetime
  currency: string;
  items: LineItem[];
  tax: number;
  tip: number;
  isRefund?: boolean;
  imageUrl?: string;
  note?: string;
}

export interface ListItem {
  id: string;
  productId?: string;
  name: string;
  qty: number;
  price: number; // historical estimate per unit
  merchant?: string;
  category: Category;
  checked: boolean;
}

export type ListStatus = "active" | "completed" | "archived";
export interface ShoppingList {
  id: string;
  name: string;
  source: "manual" | "ai";
  status: ListStatus;
  budget?: number;
  items: ListItem[];
  createdAt: string;
}

export interface Budget {
  id: string;
  label: string;
  kind: "overall" | "category" | "merchant";
  target?: string; // category name or merchant id
  amount: number;
}

export type Block =
  | { type: "list"; list: ShoppingList; savedId?: string }
  | { type: "receipts"; ids: string[] }
  | { type: "products"; ids: string[] }
  | { type: "stats"; items: { label: string; value: string; sub?: string }[] }
  | { type: "bars"; title: string; data: { label: string; value: number }[] }
  | { type: "notice"; text: string };

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  blocks?: Block[];
  followUps?: string[];
}

export interface Settings {
  name: string;
  email: string;
  currency: string;
  theme: "light" | "dark" | "system";
  dietary: string[];
  preferredMerchants: string[];
  notifications: { restock: boolean; budget: boolean; weekly: boolean };
  shareAnalytics: boolean;
}
