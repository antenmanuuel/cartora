import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Sparkles, Store } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/cartora/store";
import { datePreset, productStats, total, trend } from "@/lib/cartora/analytics";
import { generateList } from "@/lib/cartora/mock-ai";
import { money } from "@/lib/cartora/format";
import { Screen, Card, Section, Stat, List, Row, ReceiptRow, MerchantAvatar, Empty } from "@/components/cartora/ui";
import { TrendChart } from "@/components/cartora/charts";
import { pageHead } from "@/lib/cartora/head";

export const Route = createFileRoute("/merchants/$id")({
  head: pageHead("Merchant", "Spending, visits, frequent products and historical prices for one merchant."),
  component: MerchantDetail,
});

function MerchantDetail() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const { receipts, products, merchants, upsertList, settings } = useStore();
  const m = merchants.find((x) => x.id === id);
  const rs = useMemo(() => receipts.filter((r) => r.merchantId === id), [receipts, id]);
  const stats = useMemo(() => productStats(receipts, products, undefined, { merchantId: id }), [receipts, products, id]);
  if (!m) return <Screen title="Merchant" back><Empty icon={Store} title="Merchant not found" /></Screen>;
  const spend = rs.reduce((s, r) => s + total(r), 0);
  const visits = rs.filter((r) => !r.isRefund);
  const dates = visits.map((r) => new Date(r.date).getTime()).sort();
  const freq = dates.length > 1 ? Math.round((dates[dates.length - 1]! - dates[0]!) / 86400000 / (dates.length - 1)) : null;

  const gen = () => {
    const l = generateList({ receipts, products, merchants, dietary: settings.dietary }, { merchantId: id }, `${m.name} list`);
    if (!l.items.length) { toast.error("Not enough purchase history at this merchant yet"); return; }
    upsertList(l); toast.success(`Created “${l.name}”`);
    nav({ to: "/lists/$id", params: { id: l.id } });
  };

  return (
    <Screen title={m.name} back>
      <div className="flex items-center gap-3">
        <MerchantAvatar merchant={m} size={56} />
        <div>
          <h1 className="text-xl font-bold">{m.name}</h1>
          <div className="text-[13px] text-muted-foreground">{m.kind}{m.addedByScan ? " · added from a scan" : ""}</div>
          <div className="text-[12px] text-muted-foreground">{m.locations.join(" · ")}</div>
        </div>
      </div>
      <Button onClick={gen} className="h-12 w-full rounded-xl"><Sparkles className="size-4" /> Generate shopping list</Button>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Total spending" value={money(spend)} />
        <Stat label="Visits" value={visits.length} />
        <Stat label="Avg. transaction" value={money(visits.length ? spend / visits.length : 0)} />
        <Stat label="Typical frequency" value={freq ? `Every ${freq}d` : "—"} />
      </div>
      <Section title="Spending trend (6 months)"><Card className="px-2"><TrendChart data={trend(rs, { start: datePreset("this_year")!.start - 200 * 86400000, end: Date.now() }).data.filter((x, i, a) => i >= a.length - 7)} height={150} /></Card></Section>
      <Section title="Frequently purchased here">
        <List>
          {stats.slice(0, 6).map((s) => <Row key={s.product.id} to="/products/$id" params={{ id: s.product.id }} title={s.product.name} subtitle={`${s.occasions}× · historical ${money(s.low)}–${money(s.high)}`} right={<span className="font-semibold tabular">{money(s.last)}</span>} />)}
          {!stats.length && <div className="py-4 text-sm text-muted-foreground">No products yet.</div>}
        </List>
      </Section>
      <Section title="Recent receipts" action={<Link to="/receipts" search={{ merchant: id }} className="text-sm font-medium text-primary">See all</Link>}>
        <List>{rs.slice(0, 5).map((r) => <ReceiptRow key={r.id} r={r} merchant={m} />)}</List>
      </Section>
    </Screen>
  );
}
