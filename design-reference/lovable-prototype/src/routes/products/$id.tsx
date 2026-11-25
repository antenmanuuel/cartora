import { createFileRoute } from "@tanstack/react-router";
import { Package, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/cartora/store";
import { useProductStats } from "@/lib/cartora/hooks";
import { money, fmtDate, uid, DAY } from "@/lib/cartora/format";
import { Screen, Card, Section, Stat, List, Row, Empty } from "@/components/cartora/ui";
import { PriceChart, HBars } from "@/components/cartora/charts";
import { pageHead } from "@/lib/cartora/head";

export const Route = createFileRoute("/products/$id")({
  head: pageHead("Product", "Historical prices, purchase frequency and merchant comparisons for a product."),
  component: ProductDetail,
});

function ProductDetail() {
  const { id } = Route.useParams();
  const { products, merchants, receipts, lists, upsertList, createList } = useStore();
  const p = products.find((x) => x.id === id);
  const s = useProductStats().find((x) => x.product.id === id);
  if (!p) return <Screen title="Product" back><Empty icon={Package} title="Product not found" /></Screen>;
  const mName = (mid: string) => merchants.find((m) => m.id === mid)?.name ?? "Unknown";
  const byMerchant = s ? Object.entries(s.history.reduce<Record<string, number[]>>((a, h) => { (a[h.merchantId] ??= []).push(h.price); return a; }, {})).map(([mid, ps]) => ({ label: `${mName(mid)} (avg)`, value: ps.reduce((x, y) => x + y, 0) / ps.length })) : [];

  const add = () => {
    const item = { id: uid("i"), productId: p.id, name: p.name, qty: 1, price: s?.last ?? 0, merchant: s ? mName(s.preferredMerchantId) : undefined, category: p.category, checked: false };
    const active = lists.find((l) => l.status === "active");
    if (active) { upsertList({ ...active, items: [...active.items, item] }); toast.success(`Added to ${active.name}`); }
    else { createList("My list", [item]); toast.success("Added to a new list"); }
  };

  return (
    <Screen title={p.name} back>
      <div>
        <h1 className="title-lg">{p.name}</h1>
        <div className="text-[13px] text-muted-foreground">{[p.brand, p.category, p.size].filter(Boolean).join(" · ")}</div>
      </div>
      {s ? (
        <>
          <Card>
            <div className="text-[12px] font-medium uppercase tracking-wide text-muted-foreground">Last price you paid · historical</div>
            <div className="figure-xl">{money(s.last)}</div>
            <div className="text-[13px] text-muted-foreground">{fmtDate(s.lastDate, { month: "long", day: "numeric" })} at {mName(s.history[s.history.length - 1]!.merchantId)}. Current store prices may differ.</div>
          </Card>
          <Button onClick={add} className="h-12 w-full rounded-xl"><Plus className="size-4" /> Add to shopping list</Button>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Average" value={money(s.avg)} /><Stat label="Lowest" value={money(s.low)} /><Stat label="Highest" value={money(s.high)} />
            <Stat label="Purchases" value={s.occasions} /><Stat label="Quantity" value={s.qty} /><Stat label="Spent" value={money(s.spend)} />
          </div>
          <Card className="grid grid-cols-2 gap-3 text-[13px]">
            <div><div className="text-muted-foreground">Typical interval</div><div className="font-semibold">{s.interval ? `Every ${s.interval} days` : "Not enough data"}</div></div>
            <div><div className="text-muted-foreground">Estimated next purchase</div><div className="font-semibold">{s.interval ? fmtDate(new Date(new Date(s.lastDate).getTime() + s.interval * DAY).toISOString(), { month: "short", day: "numeric" }) : "—"}</div></div>
          </Card>
          <Section title="Historical price"><Card className="px-2"><PriceChart data={s.history.map((h) => ({ label: fmtDate(h.date), price: h.price }))} /></Card></Section>
          {byMerchant.length > 1 && <Section title="Merchant comparison (historical)"><Card><HBars data={byMerchant.sort((a, b) => a.value - b.value)} /></Card></Section>}
          <Section title="Purchase history">
            <List>
              {[...s.history].reverse().slice(0, 10).map((h) => {
                const r = receipts.find((x) => x.id === h.receiptId);
                return <Row key={h.receiptId} to="/receipts/$id" params={{ id: h.receiptId }} title={mName(h.merchantId)} subtitle={fmtDate(h.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" })} right={<div><div className="font-semibold tabular">{money(h.price)}</div><div className="text-[11px] text-muted-foreground">{r?.location.split("·")[1]?.trim()}</div></div>} />;
              })}
            </List>
          </Section>
        </>
      ) : <Empty icon={Package} title="No purchase history" text="This product hasn't appeared on a receipt yet." action={<Button onClick={add}>Add to shopping list</Button>} />}
    </Screen>
  );
}
