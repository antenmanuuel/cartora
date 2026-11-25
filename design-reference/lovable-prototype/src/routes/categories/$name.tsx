import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/cartora/store";
import { byMerchant, datePreset, filteredSpend, productStats, sumSpend, trend } from "@/lib/cartora/analytics";
import { money, uid } from "@/lib/cartora/format";
import type { Category } from "@/lib/cartora/types";
import { Screen, Card, Section, Stat, List, Row, ReceiptRow } from "@/components/cartora/ui";
import { TrendChart, HBars } from "@/components/cartora/charts";
import { BudgetList } from "@/components/cartora/Budgets";
import { pageHead } from "@/lib/cartora/head";

export const Route = createFileRoute("/categories/$name")({
  head: pageHead("Category", "Spending, products, merchants and budget progress for one category."),
  component: CategoryDetail,
});

function CategoryDetail() {
  const name = Route.useParams().name as Category;
  const nav = useNavigate();
  const { receipts, products, merchants, budgets, createList } = useStore();
  const range = { start: Date.now() - 183 * 86400000, end: Date.now() + 1 };
  const spend = sumSpend(receipts, range, { category: name });
  const all = sumSpend(receipts, range);
  const stats = useMemo(() => productStats(receipts, products).filter((s) => s.product.category === name), [receipts, products, name]);
  const rel = receipts.filter((r) => filteredSpend(r, { category: name }) !== 0);
  const budget = budgets.filter((b) => b.kind === "category" && b.target === name);
  const month = sumSpend(receipts, datePreset("this_month")!, { category: name });

  const gen = () => {
    const items = stats.slice(0, 10).map((s) => ({ id: uid("i"), productId: s.product.id, name: s.product.name, qty: 1, price: s.last, merchant: merchants.find((m) => m.id === s.preferredMerchantId)?.name, category: name, checked: false }));
    if (!items.length) { toast.error("No products in this category yet"); return; }
    const id = createList(`${name} list`, items, { source: "ai" });
    toast.success(`Created “${name} list”`);
    nav({ to: "/lists/$id", params: { id } });
  };

  return (
    <Screen title={name} back>
      <h1 className="title-lg">{name}</h1>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Last 6 months" value={money(spend)} sub={`${all ? ((spend / all) * 100).toFixed(1) : 0}% of all spending`} />
        <Stat label="This month" value={money(month)} />
      </div>
      <Button onClick={gen} className="h-12 w-full rounded-xl"><Sparkles className="size-4" /> Generate {name.toLowerCase()} list</Button>
      {budget.length > 0 && <Section title="Budget"><BudgetList only={budget} /></Section>}
      <Section title="Spending trend"><Card className="px-2"><TrendChart data={trend(receipts, range, { category: name }).data} kind="line" height={150} /></Card></Section>
      <Section title="Merchants"><Card><HBars data={byMerchant(receipts, merchants, range, { category: name }).slice(0, 6).map((m) => ({ label: m.name, value: m.value }))} /></Card></Section>
      <Section title="Frequently purchased">
        <List>{stats.slice(0, 8).map((s) => <Row key={s.product.id} to="/products/$id" params={{ id: s.product.id }} title={s.product.name} subtitle={`${s.occasions}× · ${money(s.spend)} total`} right={<span className="font-semibold tabular">{money(s.last)}</span>} />)}</List>
      </Section>
      <Section title="Related receipts">
        <List>{rel.slice(0, 6).map((r) => <ReceiptRow key={r.id} r={r} merchant={merchants.find((m) => m.id === r.merchantId)} />)}</List>
      </Section>
    </Screen>
  );
}
