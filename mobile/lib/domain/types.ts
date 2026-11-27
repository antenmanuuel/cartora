// Integer amount in the currency's minor unit (cents for USD, yen for JPY). Never a float.
export type MinorUnits = number;

export type CurrencyCode = string;

export const CATEGORIES = [
  'Groceries',
  'Produce',
  'Dairy',
  'Meat',
  'Beverages',
  'Household',
  'Personal care',
  'Pharmacy',
  'Electronics',
  'Dining',
  'Transportation',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export type MerchantKind =
  | 'Warehouse club'
  | 'Supermarket'
  | 'Grocery'
  | 'Indian grocery'
  | 'Café'
  | 'Restaurant'
  | 'Pharmacy'
  | 'Gas station'
  | 'Clothing'
  | 'International retailer'
  | 'Store';

export type Merchant = {
  id: string;
  name: string;
  kind: MerchantKind;
  locations: string[];
  addedByScan?: boolean;
};

export type ProductTag = 'protein' | 'dairy' | 'vegan' | 'snack';

export type Product = {
  id: string;
  name: string;
  category: Category;
  brand?: string;
  size?: string;
  tags?: ProductTag[];
};

export type LineItem = {
  id: string;
  productId?: string;
  name: string;
  category: Category;
  // Can be fractional (fuel by the gallon) or negative (returns).
  qty: number;
  unitPrice: MinorUnits;
  discount: MinorUnits;
};

export type Receipt = {
  id: string;
  merchantId: string;
  location: string;
  date: string;
  currency: CurrencyCode;
  items: LineItem[];
  tax: MinorUnits;
  tip: MinorUnits;
  isRefund?: boolean;
  note?: string;
};

export type ListItem = {
  id: string;
  productId?: string;
  name: string;
  qty: number;
  estimatedPrice?: MinorUnits;
  merchant?: string;
  category: Category;
  checked: boolean;
};

export type ShoppingList = {
  id: string;
  name: string;
  source: 'manual' | 'ai';
  status: 'active' | 'completed' | 'archived';
  currency: CurrencyCode;
  budget?: MinorUnits;
  items: ListItem[];
  createdAt: string;
};

export type Budget = {
  id: string;
  label: string;
  kind: 'overall' | 'category' | 'merchant';
  target?: string;
  currency: CurrencyCode;
  amount: MinorUnits;
};
