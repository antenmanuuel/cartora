import { Check, Minus, Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import type { ListItem, ShoppingList, Category } from "@/lib/cartora/types";
import { CATEGORIES } from "@/lib/cartora/types";
import { money, uid } from "@/lib/cartora/format";
import { listTotal } from "@/lib/cartora/mock-ai";
import { Progress, Segmented } from "./ui";
import { cn } from "@/lib/utils";

export function ListSummary({ l }: { l: ShoppingList }) {
  const t = listTotal(l);
  const done = l.items.filter((i) => i.checked).length;
  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between">
        <div><div className="text-[12px] text-muted-foreground">Estimated total</div><div className="figure-lg">{money(t)}</div></div>
        <div className="text-right text-[12px] text-muted-foreground">{done}/{l.items.length} done</div>
      </div>
      {l.budget ? (<>
        <Progress value={t / l.budget} />
        <div className="text-[12px] text-muted-foreground">Budget {money(l.budget)} · {t <= l.budget ? `${money(l.budget - t)} remaining before tax` : `${money(t - l.budget)} over`}</div>
      </>) : <Progress value={l.items.length ? done / l.items.length : 0} />}
    </div>
  );
}

function ItemRow({ it, onChange, onRemove, onMove, compact }: { it: ListItem; onChange: (p: Partial<ListItem>) => void; onRemove: () => void; onMove?: (d: -1 | 1) => void; compact?: boolean }) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="py-2.5">
      <div className="flex items-center gap-3">
        <button aria-label={it.checked ? "Uncheck" : "Check"} onClick={() => onChange({ checked: !it.checked })} className={cn("pressable flex size-6 shrink-0 items-center justify-center rounded-full border-2", it.checked ? "border-accent bg-accent text-accent-foreground" : "border-border")}>
          {it.checked && <Check className="size-3.5" strokeWidth={3} />}
        </button>
        <button className="min-w-0 flex-1 text-left" onClick={() => !compact && setEditing(!editing)}>
          <div className={cn("truncate text-[15px]", it.checked && "text-muted-foreground line-through")}>{it.name}</div>
          <div className="truncate text-[12px] text-muted-foreground">{[it.merchant, it.category, `${money(it.price)} ea`].filter(Boolean).join(" · ")}</div>
        </button>
        <div className="flex items-center gap-1">
          <button aria-label="Decrease" onClick={() => it.qty > 1 ? onChange({ qty: it.qty - 1 }) : onRemove()} className="pressable flex size-7 items-center justify-center rounded-full bg-muted"><Minus className="size-3.5" /></button>
          <span className="w-5 text-center text-[14px] font-semibold tabular">{it.qty}</span>
          <button aria-label="Increase" onClick={() => onChange({ qty: it.qty + 1 })} className="pressable flex size-7 items-center justify-center rounded-full bg-muted"><Plus className="size-3.5" /></button>
        </div>
        <span className="w-16 text-right text-[14px] font-medium tabular">{money(it.qty * it.price)}</span>
        {compact && <button aria-label="Remove" onClick={onRemove} className="pressable text-muted-foreground"><Trash2 className="size-4" /></button>}
      </div>
      {editing && (
        <div className="mt-2 space-y-2 rounded-xl bg-muted p-2">
          <Input aria-label="Name" value={it.name} onChange={(e) => onChange({ name: e.target.value })} className="h-9 bg-card" />
          <div className="grid grid-cols-3 gap-2">
            <Input aria-label="Price" type="number" step="0.01" value={it.price} onChange={(e) => onChange({ price: Number(e.target.value) })} className="h-9 bg-card" />
            <Input aria-label="Merchant" placeholder="Merchant" value={it.merchant ?? ""} onChange={(e) => onChange({ merchant: e.target.value })} className="h-9 bg-card" />
            <select aria-label="Category" value={it.category} onChange={(e) => onChange({ category: e.target.value as Category })} className="h-9 rounded-md border bg-card px-1 text-[13px]">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div className="flex justify-between">
            {onMove && <div className="flex gap-1"><button aria-label="Move up" onClick={() => onMove(-1)} className="rounded-lg bg-card p-1.5"><ChevronUp className="size-4" /></button><button aria-label="Move down" onClick={() => onMove(1)} className="rounded-lg bg-card p-1.5"><ChevronDown className="size-4" /></button></div>}
            <button onClick={onRemove} className="flex items-center gap-1 text-[13px] font-medium text-destructive"><Trash2 className="size-4" />Remove</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ListEditor({ l, onChange, compact }: { l: ShoppingList; onChange: (l: ShoppingList) => void; compact?: boolean }) {
  const [group, setGroup] = useState<"none" | "category" | "merchant">("none");
  const [name, setName] = useState("");
  const set = (items: ListItem[]) => onChange({ ...l, items });
  const upd = (id: string, p: Partial<ListItem>) => set(l.items.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const rm = (id: string) => set(l.items.filter((i) => i.id !== id));
  const move = (id: string, d: -1 | 1) => { const a = [...l.items]; const i = a.findIndex((x) => x.id === id); const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j]!, a[i]!]; set(a); };
  const groups = group === "none" ? [["", l.items] as const] : Object.entries(l.items.reduce<Record<string, ListItem[]>>((acc, i) => { const k = (group === "category" ? i.category : i.merchant) || "Other"; (acc[k] ??= []).push(i); return acc; }, {}));
  return (
    <div className="space-y-3">
      {!compact && <Segmented value={group} onChange={setGroup} options={[{ value: "none", label: "My order" }, { value: "category", label: "Category" }, { value: "merchant", label: "Merchant" }]} />}
      {groups.map(([g, items]) => (
        <div key={g || "all"}>
          {g && <div className="pt-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{g}</div>}
          <div className="divide-y">{items.map((it) => <ItemRow key={it.id} it={it} compact={compact} onChange={(p) => upd(it.id, p)} onRemove={() => rm(it.id)} {...(group === "none" ? { onMove: (d: -1 | 1) => move(it.id, d) } : {})} />)}</div>
        </div>
      ))}
      {!compact && (
        <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; set([...l.items, { id: uid("i"), name: name.trim(), qty: 1, price: 0, category: "Groceries", checked: false }]); setName(""); }} className="flex gap-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add an item" className="h-11 rounded-xl" />
          <button type="submit" aria-label="Add item" className="pressable flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Plus className="size-5" /></button>
        </form>
      )}
    </div>
  );
}
