import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Share2, Copy, CheckCircle2, ListChecks, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/cartora/store";
import { listTotal } from "@/lib/cartora/mock-ai";
import { money, uid } from "@/lib/cartora/format";
import { Screen, Card, Empty, Confirm } from "@/components/cartora/ui";
import { ListEditor, ListSummary } from "@/components/cartora/ListEditor";
import { pageHead } from "@/lib/cartora/head";
import { useState } from "react";

export const Route = createFileRoute("/lists/$id")({
  head: pageHead("Shopping list", "Check off items, adjust quantities and track your list against its budget."),
  component: ListDetail,
});

function ListDetail() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const l = useStore((s) => s.lists.find((x) => x.id === id));
  const { upsertList, deleteList } = useStore();
  const [renaming, setRenaming] = useState(false);
  if (!l) return <Screen title="List" back><Empty icon={ListChecks} title="List not found" /></Screen>;
  const merchants = [...new Set(l.items.map((i) => i.merchant).filter(Boolean))];
  const text = `${l.name}\n` + l.items.map((i) => `${i.checked ? "☑" : "☐"} ${i.name} ×${i.qty} — ${money(i.qty * i.price)}`).join("\n") + `\nEstimated total: ${money(listTotal(l))} (historical prices)`;

  return (
    <Screen title={l.name} back right={<Confirm title="Delete list?" text="This can't be undone." onConfirm={() => { deleteList(l.id); nav({ to: "/lists" }); }} trigger={<button aria-label="Delete list" className="p-2 text-destructive"><Trash2 className="size-5" /></button>} />}>
      <div>
        {renaming ? (
          <Input autoFocus defaultValue={l.name} onBlur={(e) => { upsertList({ ...l, name: e.target.value || l.name }); setRenaming(false); }} className="h-11 text-lg font-bold" />
        ) : (
          <button onClick={() => setRenaming(true)} className="flex items-center gap-2 text-left"><h1 className="title-lg">{l.name}</h1><Pencil className="size-4 text-muted-foreground" /></button>
        )}
        <div className="text-[13px] text-muted-foreground">{merchants.length ? merchants.join(", ") : "Any merchant"}{l.status !== "active" ? ` · ${l.status}` : ""}</div>
      </div>
      <Card className="space-y-3">
        <ListSummary l={l} />
        <label className="flex items-center justify-between text-[13px]"><span className="text-muted-foreground">Budget</span><Input type="number" aria-label="Budget" value={l.budget ?? ""} placeholder="None" onChange={(e) => upsertList({ ...l, budget: e.target.value ? Number(e.target.value) : undefined } as typeof l)} className="h-8 w-24 text-right" /></label>
      </Card>
      <Card className="py-2"><ListEditor l={l} onChange={upsertList} /></Card>
      <p className="text-center text-[12px] text-muted-foreground">Prices are historical estimates from your receipts and may differ from current prices.</p>
      <div className="grid grid-cols-3 gap-2">
        <Button variant="secondary" className="h-11 rounded-xl" onClick={async () => { if (navigator.share) { try { await navigator.share({ title: l.name, text }); } catch { /* */ } } else { await navigator.clipboard.writeText(text); toast.success("Copied to share"); } }}><Share2 className="size-4" />Share</Button>
        <Button variant="secondary" className="h-11 rounded-xl" onClick={async () => { await navigator.clipboard.writeText(text); upsertList({ ...l, id: uid("l"), name: `${l.name} (copy)`, createdAt: new Date().toISOString(), status: "active" }); toast.success("Copied text & duplicated list"); }}><Copy className="size-4" />Copy</Button>
        <Button className="h-11 rounded-xl" onClick={() => { upsertList({ ...l, status: l.status === "completed" ? "active" : "completed", items: l.items.map((i) => ({ ...i, checked: l.status !== "completed" })) }); toast.success(l.status === "completed" ? "List reopened" : "List completed"); }}><CheckCircle2 className="size-4" />{l.status === "completed" ? "Reopen" : "Done"}</Button>
      </div>
    </Screen>
  );
}
