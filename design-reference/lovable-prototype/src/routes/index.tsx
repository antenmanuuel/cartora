import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bell, ScanLine, Sparkles, ListPlus, BarChart3, Plus, ArrowUpRight } from "lucide-react";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import { useStore } from "@/lib/cartora/store";
import { useProductStats } from "@/lib/cartora/hooks";
import { datePreset, periodRange, restockSuggestions, sumSpend, trend, inRange } from "@/lib/cartora/analytics";
import { money, initials } from "@/lib/cartora/format";
import { Card, Section, SeeAll, Segmented, Delta, List, ReceiptRow, Progress, Row } from "@/components/cartora/ui";
import { pageHead } from "@/lib/cartora/head";

export const Route = createFileRoute("/")({
  head: pageHead("Home", "Your spending at a glance: recent receipts, restock suggestions and budget progress."),
  component: Home,
});

const enter = (delay = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as const } });

function Home() {
  const { receipts, merchants, settings, budgets, lists, upsertList, createList } = useStore();
  const stats = useProductStats();
  const nav = useNavigate();
  const [p, setP] = useState<"week" | "month">("month");
  const { cur, prev } = periodRange(p);
  const spend = sumSpend(receipts, cur);
  const prevSpend = sumSpend(receipts, prev);
  const inCur = receipts.filter((r) => inRange(r, cur));
  const chart = useMemo(() => trend(receipts, datePreset(p === "week" ? "last_30" : "last_90")!).data, [receipts, p]);
  const restock = useMemo(() => restockSuggestions(stats).slice(0, 3), [stats]);
  const month = periodRange("month").cur;
  const overall = budgets.find((b) => b.kind === "overall");
  const monthSpend = sumSpend(receipts, month);
  const hour = new Date().getHours();

  const addToList = (pid: string) => {
    const s = stats.find((x) => x.product.id === pid)!;
    const item = { id: crypto.randomUUID(), productId: pid, name: s.product.name, qty: 1, price: s.last, merchant: merchants.find((m) => m.id === s.preferredMerchantId)?.name, category: s.product.category, checked: false };
    const active = lists.find((l) => l.status === "active");
    if (active) { upsertList({ ...active, items: [...active.items, item] }); toast.success(`Added to ${active.name}`); }
    else { createList("Restock", [item]); toast.success("Added to a new list"); }
  };

  return (
    <div className="min-h-dvh pb-32 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <motion.header {...enter()} className="flex items-center justify-between px-5 py-3">
        <div>
          <div className="font-display text-[21px] font-bold tracking-[-0.04em]">cartora<span className="text-accent">.</span></div>
          <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</div>
        </div>
        <div className="flex items-center gap-2">
          <button aria-label="Notifications" onClick={() => toast("No new notifications", { description: restock.length ? `${restock.length} restock suggestions below.` : undefined })} className="glass-control pressable flex size-11 items-center justify-center rounded-full"><Bell className="size-[18px]" /></button>
          <Link to="/settings" aria-label="Profile" className="pressable flex size-11 items-center justify-center rounded-full bg-foreground text-[13px] font-bold text-background">{initials(settings.name)}</Link>
        </div>
      </motion.header>

      <motion.div {...enter(0.04)} className="px-5 pb-5 pt-3">
        <p className="text-[15px] text-muted-foreground">Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}, {settings.name}</p>
        <h1 className="mt-1 max-w-[330px] font-display text-[34px] font-semibold leading-[1.06] tracking-[-0.045em]">Your money,<br />made clearer.</h1>
      </motion.div>

      <motion.section {...enter(0.08)} className="px-4" aria-label="Spending summary">
        <div className="relative overflow-hidden rounded-[30px] border border-primary-foreground/20 bg-primary px-5 pb-4 pt-5 text-primary-foreground shadow-glass">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-primary-foreground/75">{p === "week" ? "This week" : "This month"}</span>
            <Segmented inverse className="w-[146px]" value={p} onChange={setP} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
          </div>
          <div className="mt-7 font-display text-[46px] font-semibold leading-none tracking-[-0.055em] tabular">{money(spend)}</div>
          <div className="mt-3 inline-flex rounded-full bg-primary-foreground/10 px-2.5 py-1"><Delta cur={spend} prev={prevSpend} className="text-primary-foreground" /></div>
          <div className="-mx-5 mt-3 h-[82px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart} margin={{ top: 8, bottom: 0, left: 0, right: 0 }}>
                <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent-bright)" stopOpacity={0.38} /><stop offset="100%" stopColor="var(--accent-bright)" stopOpacity={0} /></linearGradient></defs>
                <Area type="monotone" dataKey="value" stroke="var(--accent-bright)" strokeWidth={3} fill="url(#hg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 border-t border-primary-foreground/20 pt-4 text-[13px]">
            <div><span className="font-display text-lg font-semibold tabular">{inCur.length}</span> <span className="text-primary-foreground/70">receipts</span></div>
            <div className="border-l border-primary-foreground/20 pl-5"><span className="font-display text-lg font-semibold tabular">{new Set(inCur.map((r) => r.merchantId)).size}</span> <span className="text-primary-foreground/70">merchants</span></div>
          </div>
        </div>
      </motion.section>

      <motion.div {...enter(0.12)} className="glass-panel mx-4 mt-6 grid grid-cols-4 overflow-hidden rounded-[24px]">
        {[
          { to: "/scan", label: "Scan", icon: ScanLine, primary: true },
          { to: "/assistant", label: "Ask AI", icon: Sparkles },
          { to: "/lists", label: "New list", icon: ListPlus, search: { new: 1 } },
          { to: "/analytics", label: "Insights", icon: BarChart3 },
        ].map((a) => (
          <button key={a.label} onClick={() => nav({ to: a.to as "/", search: (a.search ?? {}) as never })} className="pressable flex min-h-[78px] flex-col items-center justify-center gap-2 border-r border-border/80 last:border-r-0">
            <a.icon className={a.primary ? "size-[22px] text-accent" : "size-[22px] text-primary"} strokeWidth={a.primary ? 2.4 : 1.8} />
            <span className="text-[11px] font-semibold">{a.label}</span>
          </button>
        ))}
      </motion.div>

      <div className="space-y-9 px-5 pt-8">
        {overall && (
          <motion.div {...enter(0.16)}>
            <Link to="/analytics" hash="budgets" className="glass-panel block rounded-[24px] p-5">
              <div className="flex items-start justify-between gap-4">
                <div><div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-secondary-foreground">Monthly budget</div><div className="mt-2 font-display text-[22px] font-semibold tracking-[-0.035em] tabular">{money(monthSpend)} <span className="text-sm font-normal text-muted-foreground">/ {money(overall.amount)}</span></div></div>
                <ArrowUpRight className="size-5 text-primary" />
              </div>
              <Progress className="mt-5 h-1.5 bg-background" value={monthSpend / overall.amount} />
              <div className="mt-2.5 text-[13px] font-medium text-secondary-foreground">{monthSpend <= overall.amount ? `${money(overall.amount - monthSpend)} left to spend` : `${money(monthSpend - overall.amount)} over budget`}</div>
            </Link>
          </motion.div>
        )}

        <Section title="Recent receipts" action={<SeeAll to="/receipts" />}>
          <List>{receipts.slice(0, 4).map((r) => <ReceiptRow key={r.id} r={r} merchant={merchants.find((m) => m.id === r.merchantId)} />)}</List>
        </Section>

        {restock.length > 0 && (
          <Section title="Worth restocking">
            <List>
              {restock.map(({ s, since }) => (
                <div key={s.product.id} className="flex min-h-11 items-center gap-3 py-4">
                  <Link to="/products/$id" params={{ id: s.product.id }} className="pressable min-w-0 flex-1">
                    <div className="text-[15px] font-semibold">{s.product.name}</div>
                    <div className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">Every {s.interval} days · last bought {since} days ago</div>
                  </Link>
                  <button aria-label={`Add ${s.product.name} to list`} onClick={() => addToList(s.product.id)} className="pressable flex size-11 items-center justify-center rounded-full bg-secondary text-primary"><Plus className="size-5" /></button>
                </div>
              ))}
            </List>
          </Section>
        )}

        <Section title="Your usuals" action={<SeeAll to="/analytics" label="Insights" />}>
          <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1">
            {stats.slice(0, 8).map((s, i) => (
              <Link key={s.product.id} to="/products/$id" params={{ id: s.product.id }} className="glass-panel pressable flex min-h-40 w-44 shrink-0 snap-start flex-col rounded-[22px] p-4">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"><span>{s.product.category}</span><span>{String(i + 1).padStart(2, "0")}</span></div>
                <div className="mt-5 line-clamp-2 font-display text-[18px] font-semibold leading-tight tracking-[-0.025em]">{s.product.name}</div>
                <div className="mt-auto pt-5"><div className="font-display text-[22px] font-semibold tracking-[-0.04em] tabular">{money(s.last)}</div><div className="mt-1 truncate text-[11px] text-muted-foreground">{s.occasions}× bought · {merchants.find((m) => m.id === s.preferredMerchantId)?.name}</div></div>
              </Link>
            ))}
          </div>
        </Section>

        <section className="overflow-hidden rounded-[26px] border border-background/10 bg-foreground p-5 text-background shadow-glass">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-background/65"><Sparkles className="size-4 text-accent" /> Ask Cartora</div>
          <h2 className="mt-3 font-display text-[26px] font-semibold leading-tight tracking-[-0.04em]">Questions in.<br />Useful answers out.</h2>
          <div className="mt-5 border-t border-background/20">
            {["Create my usual shopping list", "How much did I spend this month?", "What should I consider restocking?"].map((q) => (
              <Row key={q} onClick={() => nav({ to: "/assistant", search: { q } as never })} title={<span className="text-[13px] font-medium text-background">{q}</span>} className="border-b border-background/15 py-3 last:border-b-0 [&_svg]:text-background/60" />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
