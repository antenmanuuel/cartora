import { useState } from "react";
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/cartora/store";
import { CATEGORIES, type Budget } from "@/lib/cartora/types";
import { uid } from "@/lib/cartora/format";

export function BudgetEditor({ budget, open, onOpenChange }: { budget?: Budget; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { merchants, upsertBudget, deleteBudget } = useStore();
  const [b, setB] = useState<Budget>(budget ?? { id: uid("b"), label: "Groceries", kind: "category", target: "Groceries", amount: 200 });
  const sel = "h-11 w-full rounded-xl border bg-card px-3";
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto max-w-[440px]">
        <DrawerHeader><DrawerTitle>{budget ? "Edit budget" : "New budget"}</DrawerTitle></DrawerHeader>
        <div className="space-y-3 px-4">
          {b.kind !== "overall" && (
            <>
              <select aria-label="Type" className={sel} value={b.kind} onChange={(e) => { const kind = e.target.value as Budget["kind"]; const target = kind === "category" ? "Groceries" : merchants[0]?.id; setB({ ...b, kind, target, label: kind === "category" ? "Groceries" : merchants[0]?.name ?? "" }); }}>
                <option value="category">Category budget</option><option value="merchant">Merchant budget</option>
              </select>
              <select aria-label="Target" className={sel} value={b.target} onChange={(e) => setB({ ...b, target: e.target.value, label: b.kind === "category" ? e.target.value : merchants.find((m) => m.id === e.target.value)?.name ?? "" })}>
                {b.kind === "category" ? CATEGORIES.map((c) => <option key={c}>{c}</option>) : merchants.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </>
          )}
          <label className="block text-[13px] font-semibold">Monthly amount ($)<Input type="number" value={b.amount} onChange={(e) => setB({ ...b, amount: Number(e.target.value) })} className="mt-1 h-11 rounded-xl" /></label>
        </div>
        <DrawerFooter className="flex-row">
          {budget && b.kind !== "overall" && <Button variant="secondary" className="flex-1 text-destructive" onClick={() => { deleteBudget(b.id); onOpenChange(false); }}>Delete</Button>}
          <Button className="flex-[2]" onClick={() => { if (b.amount > 0) { upsertBudget(b); onOpenChange(false); } }}>Save</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
