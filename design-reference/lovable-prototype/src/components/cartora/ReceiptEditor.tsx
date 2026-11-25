import { Plus, Trash2, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CATEGORIES, type Category, type LineItem } from "@/lib/cartora/types";
import { lineTotal } from "@/lib/cartora/analytics";
import { money, round2, uid } from "@/lib/cartora/format";
import { Card } from "./ui";
import { cn } from "@/lib/utils";

export interface Draft {
  merchantName: string;
  location: string;
  date: string; // yyyy-mm-dd
  time: string; // hh:mm
  currency: string;
  items: (LineItem & { uncertain?: boolean })[];
  tax: number;
  tip: number;
}

const F = ({ label, children, warn }: { label: string; children: React.ReactNode; warn?: boolean }) => (
  <label className="block space-y-1"><span className={cn("flex items-center gap-1 text-[12px] font-medium text-muted-foreground", warn && "text-warning")}>{warn && <AlertTriangle className="size-3" />}{label}</span>{children}</label>
);

export function ReceiptEditor({ d, set, merchantWarn }: { d: Draft; set: (d: Draft) => void; merchantWarn?: boolean }) {
  const sub = round2(d.items.reduce((s, it) => s + lineTotal(it), 0));
  const upd = (id: string, p: Partial<LineItem>) => set({ ...d, items: d.items.map((it) => (it.id === id ? { ...it, ...p, uncertain: false } : it)) });
  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <F label={merchantWarn ? "Merchant — new, please confirm the name" : "Merchant"} warn={merchantWarn}><Input value={d.merchantName} onChange={(e) => set({ ...d, merchantName: e.target.value })} className="h-11 rounded-xl" /></F>
        <F label="Location"><Input value={d.location} onChange={(e) => set({ ...d, location: e.target.value })} className="h-11 rounded-xl" /></F>
        <div className="grid grid-cols-3 gap-2">
          <F label="Date"><Input type="date" value={d.date} onChange={(e) => set({ ...d, date: e.target.value })} className="h-11 rounded-xl px-2" /></F>
          <F label="Time"><Input type="time" value={d.time} onChange={(e) => set({ ...d, time: e.target.value })} className="h-11 rounded-xl px-2" /></F>
          <F label="Currency">
            <select value={d.currency} onChange={(e) => set({ ...d, currency: e.target.value })} className="h-11 w-full rounded-xl border bg-card px-2 text-sm">
              {["USD", "CAD", "EUR", "GBP", "INR", "MXN"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </F>
        </div>
      </Card>

      <div className="flex items-center justify-between"><h3 className="section-title">Products</h3><span className="text-[13px] text-muted-foreground">{d.items.length} lines</span></div>
      <div className="space-y-2">
        {d.items.map((it) => (
          <Card key={it.id} className={cn("space-y-2 p-3", it.uncertain && "border-warning")}>
            {it.uncertain && <div className="flex items-center gap-1 text-[12px] font-medium text-warning"><AlertTriangle className="size-3" /> Low confidence — please check</div>}
            <div className="flex gap-2">
              <Input aria-label="Product name" value={it.name} onChange={(e) => upd(it.id, { name: e.target.value })} className="h-10 flex-1 rounded-lg" />
              <button aria-label="Remove product" onClick={() => set({ ...d, items: d.items.filter((x) => x.id !== it.id) })} className="pressable flex size-10 items-center justify-center rounded-lg text-destructive"><Trash2 className="size-4" /></button>
            </div>
            <div className="grid grid-cols-[1fr_56px_76px_64px] gap-2">
              <select aria-label="Category" value={it.category} onChange={(e) => upd(it.id, { category: e.target.value as Category })} className="h-9 min-w-0 rounded-lg border bg-card px-1 text-[13px]">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <Input aria-label="Quantity" type="number" step="any" value={it.qty} onChange={(e) => upd(it.id, { qty: Number(e.target.value) })} className="h-9 rounded-lg px-2 text-[13px]" />
              <Input aria-label="Unit price" type="number" step="0.01" value={it.unitPrice} onChange={(e) => upd(it.id, { unitPrice: Number(e.target.value) })} className="h-9 rounded-lg px-2 text-[13px]" />
              <Input aria-label="Discount" type="number" step="0.01" value={it.discount} onChange={(e) => upd(it.id, { discount: Number(e.target.value) })} className="h-9 rounded-lg px-2 text-[13px]" />
            </div>
            <div className="flex justify-between text-[12px] text-muted-foreground"><span>Category · Qty · Unit · Discount</span><span className="font-semibold text-foreground tabular">{money(lineTotal(it), d.currency)}</span></div>
          </Card>
        ))}
        <button onClick={() => set({ ...d, items: [...d.items, { id: uid("li"), name: "New item", category: "Groceries", qty: 1, unitPrice: 0, discount: 0 }] })} className="pressable flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed py-3 text-sm font-medium text-primary">
          <Plus className="size-4" /> Add product
        </button>
      </div>

      <Card className="space-y-2 text-[15px]">
        <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular">{money(sub, d.currency)}</span></div>
        <div className="flex items-center justify-between"><span className="text-muted-foreground">Tax</span><Input aria-label="Tax" type="number" step="0.01" value={d.tax} onChange={(e) => set({ ...d, tax: Number(e.target.value) })} className="h-8 w-24 rounded-lg text-right" /></div>
        <div className="flex items-center justify-between"><span className="text-muted-foreground">Tip</span><Input aria-label="Tip" type="number" step="0.01" value={d.tip} onChange={(e) => set({ ...d, tip: Number(e.target.value) })} className="h-8 w-24 rounded-lg text-right" /></div>
        <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span className="tabular">{money(round2(sub + d.tax + d.tip), d.currency)}</span></div>
      </Card>
    </div>
  );
}

export const toIsoDate = (date: string, time: string) => new Date(`${date}T${time || "12:00"}`).toISOString();
export const splitIso = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
};
