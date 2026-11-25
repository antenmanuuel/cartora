import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/cartora/store";
import { byCategory, byMerchant, inRange, periodRange, productStats, sumSpend, trend, type Period, type LineFilter } from "@/lib/cartora/analytics";
import { money, fmtDate, DAY } from "@/lib/cartora/format";
import { CATEGORIES, type Category } from "@/lib/cartora/types";
import { Screen, Card, Section, Segmented, Stat, Delta, List, Row, MerchantAvatar } from "@/components/cartora/ui";
import { TrendChart, Donut, CHART_COLORS } from "@/components/cartora/charts";
import { BudgetList } from "@/components/cartora/Budgets";
import { pageHead } from "@/lib/cartora/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/analytics")({
  head: pageHead("Analytics", "Spending trends, merchant and category breakdowns, frequently bought products and historical prices."),
  component: Analytics,
});

function Analytics() {
  const { receipts, merchants, products } = useStore();
  const nav = useNavigate();
  const [period, setPeriod] = useState<Period>("month");
  const [from, setFrom] = useState(new Date(Date.now() - 60 * DAY).toISOString().slice(0, 10));
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const [f, setF] = useState<LineFilter>({});
  const [kind, setKind] = useState<"bar" | "line">("bar");
  const [sel, setSel] = useState<number | undefined>();
  const [fsort, setFsort] = useState<"freq" | "spend" | "qty" | "recent">("freq");

  const { cur, prev } = periodRange(period, Date.now(), { start: new Date(`${from}T00:00`).getTime(), end: new Date(`${to}T00:00`).getTime() + DAY });
  const d = useMemo(() => {
    const rs = receipts.filter((r) => inRange(r, cur) && (!f.merchantId || r.merchantId === f.merchantId) && (!f.category || r.items.some((i) => i.category === f.category)) && (!f.productId || r.items.some((i) => i.productId === f.productId)));
    const spend = sumSpend(receipts, cur, f);
    const prevSpend = sumSpend(receipts, prev, f);
    const t = trend(receipts, cur, f);
    const tp = trend(receipts, prev, f);
    const ps = productStats(receipts, products, cur, f.merchantId ? { merchantId: f.merchantId } : {}).filter((s) => (!f.category || s.product.category === f.category) && (!f.productId || s.product.id === f.productId));
    const items = rs.flatMap((r) => r.items.filter((i) => (!f.category || i.category === f.category) && (!f.productId || i.productId === f.productId)));
    const days = Math.max(1, (cur.end - cur.start) / DAY);
    return {
      rs, spend, prevSpend, t, tp, ps,
      merchants: byMerchant(receipts, merchants, cur, f),
      cats: byCategory(receipts, cur, f),
      days, totalQty: items.reduce((s, i) => s + (i.qty > 0 ? Math.ceil(i.qty) : 0), 0), uniqueProducts: new Set(items.map((i) => i.productId)).size,
    };
  }, [receipts, merchants, products, cur.start, cur.end, prev.start, f]);

  const allStats = useMemo(() => productStats(receipts, products), [receipts, products]);
  const rising = allStats.filter((s) => s.occasions >= 3 && s.change > 0.02).sort((a, b) => b.change - a.change).slice(0, 4);
  const falling = allStats.filter((s) => s.occasions >= 3 && s.change < -0.02).sort((a, b) => a.change - b.change).slice(0, 4);
  const freq = [...d.ps].sort((a, b) => fsort === "freq" ? b.occasions - a.occasions : fsort === "spend" ? b.spend - a.spend : fsort === "qty" ? b.qty - a.qty : b.lastDate.localeCompare(a.lastDate)).slice(0, 8);
  const selPoint = sel !== undefined ? d.t.data[sel] : undefined;
  const sel2 = "h-9 min-w-0 flex-1 rounded-xl border bg-card px-2 text-[13px]";

  return (
    <Screen title="Analytics">
      <div className="space-y-2">
        <Segmented value={period} onChange={(v) => { setPeriod(v); setSel(undefined); }} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "quarter", label: "Quarter" }, { value: "year", label: "Year" }, { value: "custom", label: "Custom" }]} />
        {period === "custom" && <div className="grid grid-cols-2 gap-2"><Input type="date" aria-label="From" value={from} onChange={(e) => setFrom(e.target.value)} /><Input type="date" aria-label="To" value={to} onChange={(e) => setTo(e.target.value)} /></div>}
        <div className="flex gap-2">
          <select aria-label="Merchant filter" className={sel2} value={f.merchantId ?? ""} onChange={(e) => setF({ ...f, merchantId: e.target.value || undefined })}><option value="">All merchants</option>{merchants.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
          <select aria-label="Category filter" className={sel2} value={f.category ?? ""} onChange={(e) => setF({ ...f, category: (e.target.value || undefined) as Category | undefined })}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          <select aria-label="Product filter" className={sel2} value={f.productId ?? ""} onChange={(e) => setF({ ...f, productId: e.target.value || undefined })}><option value="">All products</option>{[...products].sort((a, b) => a.name.localeCompare(b.name)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </div>
      </div>

      <Card className="border-0 bg-primary text-primary-foreground">
        <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary-foreground/70">Total spending</div>
        <div className="figure-xl mt-3">{money(d.spend)}</div>
        <div className="mt-3 inline-flex rounded-full bg-primary-foreground/10 px-2.5 py-1"><Delta cur={d.spend} prev={d.prevSpend} className="text-primary-foreground" /></div>
        <div className="mt-3 text-[12px] text-primary-foreground/70">Previous period: {money(d.prevSpend)}</div>
      </Card>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Avg. daily" value={money(d.spend / d.days)} />
        <Stat label="Avg. transaction" value={money(d.rs.length ? d.spend / d.rs.length : 0)} />
        <Stat label="Receipts" value={d.rs.length} sub={`${d.rs.filter((r) => !r.isRefund).length} merchant visits`} />
        <Stat label="Unique merchants" value={new Set(d.rs.map((r) => r.merchantId)).size} />
        <Stat label="Products purchased" value={d.totalQty} />
        <Stat label="Unique products" value={d.uniqueProducts} />
      </div>

      <Section title="Spending trend" action={<Segmented className="w-28" value={kind} onChange={setKind} options={[{ value: "bar", label: "Bar" }, { value: "line", label: "Line" }]} />}>
        <Card className="px-2">
          <div className="px-2 pb-1 text-[13px] text-muted-foreground">{selPoint ? <span><b className="text-foreground">{selPoint.label}</b> · {money(selPoint.value)}</span> : `${d.t.bucket === "day" ? "Daily" : d.t.bucket === "week" ? "Weekly" : "Monthly"} totals · grey = previous period. Tap a bar.`}</div>
          <TrendChart data={d.t.data} prev={d.tp.data} kind={kind} selected={sel} onSelect={(i) => setSel(sel === i ? undefined : i)} />
        </Card>
      </Section>

      <Section title="By merchant">
        <List>
          {d.merchants.slice(0, 8).map((m) => (
            <Link key={m.id} to="/merchants/$id" params={{ id: m.id }} className="pressable block min-h-11 py-3.5">
              <div className="flex items-center gap-3">
                <MerchantAvatar name={m.name} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between text-[14px]"><span className="truncate font-medium">{m.name}</span><span className="font-semibold tabular">{money(m.value)}</span></div>
                  <div className="mt-1 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(m.value / (d.merchants[0]?.value || 1)) * 100}%` }} /></div>
                  <div className="mt-1 text-[12px] text-muted-foreground">{(m.pct * 100).toFixed(1)}% · {m.visits} visits · avg {money(m.avg)}</div>
                </div>
              </div>
            </Link>
          ))}
          {!d.merchants.length && <div className="py-6 text-center text-sm text-muted-foreground">No spending in this period.</div>}
        </List>
      </Section>

      <Section title="By category">
        <Card>
          <Donut data={d.cats.rows} onSelect={(n) => nav({ to: "/categories/$name", params: { name: n } })} center={<><div className="text-[12px] text-muted-foreground">Items</div><div className="text-lg font-bold tabular">{money(d.cats.rows.reduce((s, r) => s + r.value, 0))}</div></>} />
          <div className="divide-y">
            {d.cats.rows.map((c, i) => (
              <Link key={c.name} to="/categories/$name" params={{ name: c.name }} className="pressable flex min-h-11 items-center gap-3 py-3 text-[14px]">
                <span className="size-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                <span className="flex-1">{c.name}</span><span className="text-muted-foreground tabular">{(c.pct * 100).toFixed(1)}%</span><span className="w-20 text-right font-medium tabular">{money(c.value)}</span>
              </Link>
            ))}
            {d.cats.adjustments > 0 && <div className="flex items-center gap-3 py-2.5 text-[14px] text-muted-foreground"><span className="size-2.5 rounded-full bg-muted" /><span className="flex-1">Tax, tips & adjustments</span><span className="w-20 text-right tabular">{money(d.cats.adjustments)}</span></div>}
          </div>
        </Card>
      </Section>

      <Section title="Top products by spending">
        <List>
          {[...d.ps].sort((a, b) => b.spend - a.spend).slice(0, 6).map((s) => (
            <Row key={s.product.id} to="/products/$id" params={{ id: s.product.id }} title={s.product.name} subtitle={`${s.occasions} purchases · qty ${s.qty} · last ${money(s.last)}`} right={<span className="font-semibold tabular">{money(s.spend)}</span>} />
          ))}
        </List>
      </Section>

      <Section title="Frequently purchased">
        <Segmented value={fsort} onChange={setFsort} options={[{ value: "freq", label: "Frequency" }, { value: "spend", label: "Spending" }, { value: "qty", label: "Quantity" }, { value: "recent", label: "Recent" }]} />
        <List>
          {freq.map((s) => (
            <Link key={s.product.id} to="/products/$id" params={{ id: s.product.id }} className="pressable block min-h-11 py-3.5">
              <div className="flex justify-between"><span className="text-[15px] font-medium">{s.product.name}</span><span className="text-[15px] font-semibold tabular">{s.occasions}×</span></div>
              <div className="mt-0.5 grid grid-cols-3 gap-1 text-[12px] text-muted-foreground">
                <span>Qty {s.qty}</span><span>Spent {money(s.spend)}</span><span>Avg {money(s.avg)}</span>
                <span>Last {money(s.last)}</span><span className="truncate">{merchants.find((m) => m.id === s.preferredMerchantId)?.name}</span><span>{s.interval ? `Every ~${s.interval}d` : "—"}</span>
              </div>
              <div className="text-[12px] text-muted-foreground">Last bought {fmtDate(s.lastDate)}</div>
            </Link>
          ))}
        </List>
      </Section>

      <Section title="Price intelligence">
        <p className="-mt-1 text-[12px] text-muted-foreground">Historical prices from your receipts — not current store prices.</p>
        <div className="grid grid-cols-1 gap-2">
          {[{ t: "Rising prices", list: rising, Icon: TrendingUp, cls: "text-destructive" }, { t: "Falling prices", list: falling, Icon: TrendingDown, cls: "text-positive" }].map((g) => (
            <Card key={g.t} className="py-2">
              <div className={cn("flex items-center gap-1.5 pt-1 text-[13px] font-semibold", g.cls)}><g.Icon className="size-4" />{g.t}</div>
              {g.list.map((s) => (
                <Row key={s.product.id} to="/products/$id" params={{ id: s.product.id }} title={s.product.name} subtitle={`${money(s.history[0]!.price)} → ${money(s.last)} historical`} right={<span className={cn("text-[14px] font-semibold tabular", g.cls)}>{s.change > 0 ? "+" : ""}{(s.change * 100).toFixed(0)}%</span>} />
              ))}
              {!g.list.length && <div className="py-3 text-[13px] text-muted-foreground">None detected.</div>}
            </Card>
          ))}
        </div>
      </Section>

      <div id="budgets" />
      <Section title="Budgets"><BudgetList /></Section>
    </Screen>
  );
}
