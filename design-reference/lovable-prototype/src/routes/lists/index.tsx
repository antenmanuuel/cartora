import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Plus, Sparkles, ListChecks, MoreHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useStore } from "@/lib/cartora/store";
import { listTotal } from "@/lib/cartora/mock-ai";
import { money, uid, fmtDate } from "@/lib/cartora/format";
import type { ShoppingList } from "@/lib/cartora/types";
import { Screen, Card, Section, Empty, Progress } from "@/components/cartora/ui";
import { pageHead } from "@/lib/cartora/head";

export const Route = createFileRoute("/lists/")({
  head: pageHead("Shopping lists", "Your active, AI-generated, completed and archived shopping lists."),
  validateSearch: (s: Record<string, unknown>): { new?: number } => (s["new"] ? { new: 1 } : {}),
  component: Lists,
});

function Lists() {
  const { lists, createList, upsertList, deleteList } = useStore();
  const nav = useNavigate();
  const sp = Route.useSearch();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  useEffect(() => { if (sp.new) setOpen(true); }, [sp.new]);

  const create = () => {
    const id = createList(name.trim() || "New list", [], budget ? { budget: Number(budget) } : {});
    setOpen(false); setName(""); setBudget("");
    nav({ to: "/lists/$id", params: { id } });
  };

  const card = (l: ShoppingList) => {
    const done = l.items.filter((i) => i.checked).length;
    return (
      <Card key={l.id} className="flex items-start gap-3 p-3">
        <Link to="/lists/$id" params={{ id: l.id }} className="pressable min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[15px] font-semibold">{l.source === "ai" && <Sparkles className="size-3.5 text-accent" />}<span className="truncate">{l.name}</span></div>
          <div className="text-[12px] text-muted-foreground">{l.items.length} items · {money(listTotal(l))}{l.budget ? ` of ${money(l.budget)}` : ""} · {fmtDate(l.createdAt)}</div>
          <Progress className="mt-2 h-1.5" value={l.items.length ? done / l.items.length : 0} />
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="List actions" className="pressable rounded-full p-3 text-muted-foreground"><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => { upsertList({ ...l, id: uid("l"), name: `${l.name} (copy)`, status: "active", createdAt: new Date().toISOString(), items: l.items.map((i) => ({ ...i, id: uid("i"), checked: false })) }); toast.success("List duplicated"); }}>Duplicate</DropdownMenuItem>
            {l.status !== "archived" ? <DropdownMenuItem onClick={() => { upsertList({ ...l, status: "archived" }); toast("List archived"); }}>Archive</DropdownMenuItem> : <DropdownMenuItem onClick={() => upsertList({ ...l, status: "active" })}>Restore</DropdownMenuItem>}
            <DropdownMenuItem className="text-destructive" onClick={() => { if (confirm(`Delete “${l.name}”?`)) { deleteList(l.id); toast("List deleted"); } }}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Card>
    );
  };

  const active = lists.filter((l) => l.status === "active" && l.source === "manual");
  const ai = lists.filter((l) => l.status === "active" && l.source === "ai");
  const done = lists.filter((l) => l.status === "completed");
  const arch = lists.filter((l) => l.status === "archived");

  return (
    <Screen title="Shopping lists" right={<button aria-label="New list" onClick={() => setOpen(true)} className="pressable flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground"><Plus className="size-5" /></button>}>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" className="h-12 rounded-full" onClick={() => setOpen(true)}><Plus className="size-4" />New list</Button>
        <Button className="h-12 rounded-full" onClick={() => nav({ to: "/assistant", search: { q: "Create my usual shopping list" } })}><Sparkles className="size-4" />Generate with AI</Button>
      </div>
      {!lists.length && <Empty icon={ListChecks} title="No lists yet" text="Create one yourself or let the assistant build one from your purchase history." />}
      {active.length > 0 && <Section title="Active">{<div className="space-y-2">{active.map(card)}</div>}</Section>}
      {ai.length > 0 && <Section title="AI-generated"><div className="space-y-2">{ai.map(card)}</div></Section>}
      {done.length > 0 && <Section title="Recently completed"><div className="space-y-2">{done.map(card)}</div></Section>}
      {arch.length > 0 && <Section title="Archived"><div className="space-y-2">{arch.map(card)}</div></Section>}

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="mx-auto max-w-[440px]">
          <DrawerHeader><DrawerTitle>New shopping list</DrawerTitle></DrawerHeader>
          <div className="space-y-3 px-4">
            <Input autoFocus placeholder="List name" value={name} onChange={(e) => setName(e.target.value)} className="h-11 rounded-full" />
            <Input placeholder="Budget (optional)" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} className="h-11 rounded-full" />
          </div>
          <DrawerFooter><Button className="h-12 rounded-full" onClick={create}>Create list</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Screen>
  );
}
