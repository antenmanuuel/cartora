import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Budget, ChatMessage, ListItem, Merchant, MerchantKind, Product, Receipt, Settings, ShoppingList } from "./types";
import { buildSeed } from "./seed";
import { norm, uid } from "./format";

interface State {
  hydrated: boolean;
  session: { mode: "demo" | "account"; name: string } | null;
  merchants: Merchant[];
  products: Product[];
  receipts: Receipt[];
  lists: ShoppingList[];
  budgets: Budget[];
  chat: ChatMessage[];
  settings: Settings;
  signIn: (mode: "demo" | "account", name?: string) => void;
  signOut: () => void;
  /** Resolves merchant by name (creating it if unknown) and products by name, then saves. Returns receipt id. */
  saveReceipt: (draft: Omit<Receipt, "merchantId" | "id"> & { id?: string; merchantName: string; merchantKind?: MerchantKind }) => string;
  deleteReceipt: (id: string) => void;
  upsertList: (l: ShoppingList) => void;
  createList: (name: string, items?: ListItem[], opts?: Partial<ShoppingList>) => string;
  deleteList: (id: string) => void;
  upsertBudget: (b: Budget) => void;
  deleteBudget: (id: string) => void;
  setChat: (c: ChatMessage[]) => void;
  updateSettings: (s: Partial<Settings>) => void;
  resetData: () => void;
  clearReceipts: () => void;
}

const defaults: Settings = {
  name: "Alex", email: "alex@example.com", currency: "USD", theme: "system",
  dietary: [], preferredMerchants: ["m_costco", "m_tj"],
  notifications: { restock: true, budget: true, weekly: false }, shareAnalytics: false,
};

const fresh = () => ({ ...buildSeed(), chat: [] as ChatMessage[] });

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      hydrated: false,
      session: null,
      ...fresh(),
      settings: defaults,
      signIn: (mode, name) => set((s) => ({ session: { mode, name: name || s.settings.name }, settings: name ? { ...s.settings, name } : s.settings })),
      signOut: () => set({ session: null }),
      saveReceipt: (draft) => {
        const s = get();
        const { merchantName, merchantKind, ...rest } = draft;
        let merchants = s.merchants;
        let m = merchants.find((x) => norm(x.name) === norm(merchantName));
        if (!m) {
          m = { id: uid("m"), name: merchantName.trim() || "Unknown merchant", kind: merchantKind ?? "Store", locations: [draft.location || merchantName], addedByScan: true };
          merchants = [...merchants, m];
        } else if (draft.location && !m.locations.includes(draft.location)) {
          const upd = { ...m, locations: [...m.locations, draft.location] };
          merchants = merchants.map((x) => (x.id === upd.id ? upd : x));
          m = upd;
        }
        let products = s.products;
        const items = rest.items.map((it) => {
          let p = products.find((x) => x.id === it.productId) ?? products.find((x) => norm(x.name) === norm(it.name));
          if (!p) { p = { id: uid("p"), name: it.name, category: it.category }; products = [...products, p]; }
          return { ...it, productId: p.id };
        });
        const id = rest.id ?? uid("r");
        const receipt: Receipt = { ...rest, id, items, merchantId: m.id };
        const receipts = [receipt, ...s.receipts.filter((r) => r.id !== id)].sort((a, b) => b.date.localeCompare(a.date));
        set({ merchants, products, receipts });
        return id;
      },
      deleteReceipt: (id) => set((s) => ({ receipts: s.receipts.filter((r) => r.id !== id) })),
      upsertList: (l) => set((s) => ({ lists: s.lists.some((x) => x.id === l.id) ? s.lists.map((x) => (x.id === l.id ? l : x)) : [l, ...s.lists] })),
      createList: (name, items = [], opts = {}) => {
        const l: ShoppingList = { id: uid("l"), name, source: "manual", status: "active", items, createdAt: new Date().toISOString(), ...opts };
        set((s) => ({ lists: [l, ...s.lists] }));
        return l.id;
      },
      deleteList: (id) => set((s) => ({ lists: s.lists.filter((l) => l.id !== id) })),
      upsertBudget: (b) => set((s) => ({ budgets: s.budgets.some((x) => x.id === b.id) ? s.budgets.map((x) => (x.id === b.id ? b : x)) : [...s.budgets, b] })),
      deleteBudget: (id) => set((s) => ({ budgets: s.budgets.filter((b) => b.id !== id) })),
      setChat: (chat) => set({ chat }),
      updateSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      resetData: () => set({ ...fresh() }),
      clearReceipts: () => set({ receipts: [] }),
    }),
    {
      name: "cartora-v1",
      skipHydration: true,
      partialize: ({ hydrated: _h, ...rest }) => rest as unknown as State,
      onRehydrateStorage: () => () => useStore.setState({ hydrated: true }),
    },
  ),
);
