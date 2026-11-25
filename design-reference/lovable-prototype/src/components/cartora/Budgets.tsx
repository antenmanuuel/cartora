import { useState } from "react";
import { Plus } from "lucide-react";
import { useStore } from "@/lib/cartora/store";
import { periodRange, sumSpend } from "@/lib/cartora/analytics";
import { money } from "@/lib/cartora/format";
import type { Budget, Category } from "@/lib/cartora/types";
import { Card, Progress } from "./ui";
import { BudgetEditor } from "./BudgetEditor";

export const budgetSpend = (b: Budget, receipts: Parameters<typeof sumSpend>[0]) => {
  const r = periodRange("month").cur;
  return b.kind === "overall" ? sumSpend(receipts, r) : b.kind === "category" ? sumSpend(receipts, r, { category: b.target as Category }) : sumSpend(receipts, r, { merchantId: b.target! });
};

export function BudgetList({ only }: { only?: Budget[] }) {
  const { budgets, receipts } = useStore();
  const [edit, setEdit] = useState<Budget | undefined>();
  const [open, setOpen] = useState(false);
  const list = only ?? budgets;
  return (
    <div className="space-y-2">
      {list.map((b) => {
        const s = budgetSpend(b, receipts);
        return (
          <button key={b.id} onClick={() => { setEdit(b); setOpen(true); }} className="pressable block w-full text-left">
            <Card className="space-y-2 p-3">
              <div className="flex justify-between text-[14px]"><span className="font-medium">{b.label}{b.kind === "merchant" && <span className="text-muted-foreground"> · merchant</span>}</span><span className="tabular text-muted-foreground">{money(s)} / {money(b.amount)}</span></div>
              <Progress value={s / b.amount} />
              <div className="text-[12px] text-muted-foreground">{s <= b.amount ? `${money(b.amount - s)} left this month` : `${money(s - b.amount)} over`}</div>
            </Card>
          </button>
        );
      })}
      {!only && <button onClick={() => { setEdit(undefined); setOpen(true); }} className="pressable flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed py-3 text-sm font-medium text-primary"><Plus className="size-4" /> Add budget</button>}
      {open && <BudgetEditor key={edit?.id ?? "new"} budget={edit} open={open} onOpenChange={setOpen} />}
    </div>
  );
}
