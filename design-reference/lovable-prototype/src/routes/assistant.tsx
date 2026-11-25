import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUp, ArrowUpRight, Plus, Sparkles, Save, Wand2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/cartora/store";
import { respond, PROMPT_GROUPS, listTotal } from "@/lib/cartora/mock-ai";
import { total } from "@/lib/cartora/analytics";
import { money, uid, fmtDate } from "@/lib/cartora/format";
import type { Block, ChatMessage, ShoppingList } from "@/lib/cartora/types";
import { Card, MerchantAvatar, SimBadge, Stat } from "@/components/cartora/ui";
import { HBars } from "@/components/cartora/charts";
import { ListEditor, ListSummary } from "@/components/cartora/ListEditor";
import { useProductStats } from "@/lib/cartora/hooks";
import { pageHead } from "@/lib/cartora/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/assistant")({
  head: pageHead("Assistant", "Ask about your spending and build shopping lists from your purchase history."),
  validateSearch: (s: Record<string, unknown>): { q?: string } => (typeof s["q"] === "string" ? { q: s["q"] as string } : {}),
  component: Assistant,
});

function lastList(chat: ChatMessage[]): ShoppingList | undefined {
  for (let i = chat.length - 1; i >= 0; i--) { const b = chat[i]!.blocks?.find((x) => x.type === "list"); if (b && b.type === "list") return b.list; }
  return undefined;
}

function Assistant() {
  const { chat, setChat, receipts, products, merchants, settings, upsertList } = useStore();
  const sp = Route.useSearch();
  const nav = useNavigate();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [stream, setStream] = useState<{ id: string; n: number } | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const sent = useRef(false);

  const saveList = (msgs: ChatMessage[], l: ShoppingList) => {
    upsertList({ ...l, source: "ai" });
    const next = msgs.map((m) => ({ ...m, blocks: m.blocks?.map((b) => (b.type === "list" && b.list.id === l.id ? { ...b, list: l, savedId: l.id } : b)) }));
    toast.success(`Saved “${l.name}” to Shopping Lists`);
    return next;
  };

  const send = (text: string) => {
    if (!text.trim() || busy) return;
    const user: ChatMessage = { id: uid("c"), role: "user", text };
    const base = [...useStore.getState().chat, user];
    setChat(base); setInput(""); setBusy(true);
    setTimeout(() => {
      const ll = lastList(base);
      let reply = respond(text, { receipts, products, merchants, dietary: settings.dietary }, ll);
      let msgs = base;
      if (reply.text === "__SAVE__" && ll) { msgs = saveList(base, ll); reply = { id: uid("c"), role: "assistant", text: `Saved “${ll.name}” — ${ll.items.length} items, est. ${money(listTotal(ll))}. You'll find it in Shopping Lists.`, followUps: ["Create a shopping list under $50"] }; }
      setChat([...msgs, reply]); setBusy(false); setStream({ id: reply.id, n: 0 });
    }, 700);
  };

  useEffect(() => { if (sp.q && !sent.current) { sent.current = true; send(sp.q); nav({ to: "/assistant", search: {}, replace: true }); } }, [sp.q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!stream) return;
    const m = chat.find((x) => x.id === stream.id);
    if (!m || stream.n >= m.text.length) { setStream(null); return; }
    const t = setTimeout(() => setStream({ ...stream, n: stream.n + 4 }), 12);
    return () => clearTimeout(t);
  }, [stream, chat]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [chat.length, busy, stream?.n]);

  const updList = (mid: string, l: ShoppingList) => setChat(chat.map((m) => (m.id === mid ? { ...m, blocks: m.blocks?.map((b) => (b.type === "list" ? { ...b, list: l } : b)) } : m)));

  return (
    <div className="flex min-h-dvh flex-col pb-44">
      <header className="glass-panel sticky top-[env(safe-area-inset-top)] z-30 mx-3 mt-2 flex h-12 items-center justify-between rounded-full px-3">
        <div className="flex items-center gap-2"><span className="font-display text-[18px] font-bold tracking-[-0.04em]">cartora<span className="text-accent">.</span></span><SimBadge /></div>
        <button aria-label="New conversation" onClick={() => setChat([])} className="pressable flex min-h-11 items-center gap-1 px-2 text-[13px] font-semibold text-primary"><Plus className="size-4" />New</button>
      </header>
      <div className="flex-1 space-y-6 px-5" aria-live="polite">
        {chat.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="space-y-9 pb-4 pt-5">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-primary"><Sparkles className="size-4 text-accent" /> Assistant</div>
              <h1 className="mt-5 max-w-[360px] font-display text-[40px] font-semibold leading-[0.98] tracking-[-0.06em]">Make your receipts answer back.</h1>
              <p className="mt-5 max-w-[350px] text-[14px] leading-relaxed text-muted-foreground">This prototype has no real AI model. Answers come from simple rules over your saved receipts.</p>
            </div>
            {PROMPT_GROUPS.map((g, gi) => (
              <div key={g.title}>
                <div className="mb-2 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground"><span className="font-display text-primary">0{gi + 1}</span>{g.title}</div>
                <div className="border-y border-border/80">
                  {g.prompts.map((p) => <button key={p} onClick={() => send(p)} className="pressable flex min-h-[58px] w-full items-center justify-between gap-4 border-b border-border/80 py-3 text-left font-display text-[16px] font-medium leading-snug tracking-[-0.02em] last:border-b-0"><span>{p}</span><ArrowUpRight className="size-4 shrink-0 text-primary" /></button>)}
                </div>
              </div>
            ))}
          </motion.div>
        )}
        {chat.map((m) => {
          const shown = stream?.id === m.id ? m.text.slice(0, stream.n) : m.text;
          const streaming = stream?.id === m.id;
          return m.role === "user" ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} key={m.id} className="flex justify-end pt-2"><div className="max-w-[84%] rounded-[20px] rounded-br-[5px] bg-primary px-4 py-3 text-[15px] leading-relaxed text-primary-foreground">{m.text}</div></motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} key={m.id} className="space-y-3">
              <div className="whitespace-pre-line text-[15px] leading-[1.7]">{shown}{streaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-accent align-middle" />}</div>
              {!streaming && m.blocks?.map((b, i) => <BlockView key={i} b={b} onList={(l) => updList(m.id, l)} onSave={(l) => setChat(saveList(chat, l))} onModify={() => setInput("Remove dairy and reduce the budget to $75")} />)}
              {!streaming && m.followUps && <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">{m.followUps.map((f) => <button key={f} onClick={() => send(f)} className="pressable inline-flex min-h-11 shrink-0 items-center rounded-full bg-secondary px-4 text-[13px] font-semibold text-primary">{f}</button>)}</div>}
            </motion.div>
          );
        })}
        {busy && <div className="flex gap-1 py-2">{[0, 1, 2].map((i) => <span key={i} className="size-2 animate-bounce rounded-full bg-muted-foreground/50" style={{ animationDelay: `${i * 120}ms` }} />)}</div>}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="glass-panel fixed bottom-[calc(max(env(safe-area-inset-bottom),0.75rem)+80px)] left-1/2 z-30 flex w-[calc(100%-24px)] max-w-[436px] -translate-x-1/2 gap-2 rounded-full p-2">
        <input aria-label="Message the assistant" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about your spending…" className="h-11 flex-1 rounded-full bg-card/60 px-4 text-[15px] outline-none focus:ring-2 focus:ring-ring" />
        <button type="submit" aria-label="Send" disabled={!input.trim() || busy} className="pressable flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm disabled:opacity-40"><ArrowUp className="size-5" /></button>
      </form>
    </div>
  );
}

function BlockView({ b, onList, onSave, onModify }: { b: Block; onList: (l: ShoppingList) => void; onSave: (l: ShoppingList) => void; onModify: () => void }) {
  const { receipts, merchants } = useStore();
  const stats = useProductStats();
  if (b.type === "list") return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2 font-display text-[17px] font-semibold"><Sparkles className="size-4 text-accent" />{b.list.name}</div>
      <ListSummary l={b.list} />
      <ListEditor l={b.list} onChange={onList} compact />
      <p className="text-[11px] leading-relaxed text-muted-foreground">Estimated from historical receipt prices. Current prices and availability may differ.</p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" className="rounded-xl" onClick={onModify}><Wand2 />Modify with AI</Button>
        {b.savedId ? <Button asChild className="rounded-xl"><Link to="/lists/$id" params={{ id: b.savedId }}>Open list</Link></Button> : <Button className="rounded-xl" onClick={() => onSave(b.list)}><Save />Save list</Button>}
      </div>
    </Card>
  );
  if (b.type === "receipts") return (
    <div className="space-y-2">{b.ids.map((id) => { const r = receipts.find((x) => x.id === id); if (!r) return null; const m = merchants.find((x) => x.id === r.merchantId);
      return <Link key={id} to="/receipts/$id" params={{ id }} className="pressable flex items-center gap-3 rounded-[18px] bg-secondary p-3"><MerchantAvatar merchant={m} size={36} /><div className="flex-1 text-[14px] font-semibold">{m?.name}<div className="text-[12px] font-normal text-muted-foreground">{fmtDate(r.date, { weekday: "short", month: "short", day: "numeric" })}</div></div><span className="font-display font-semibold tabular">{money(total(r))}</span></Link>; })}</div>
  );
  if (b.type === "products") return (
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">{b.ids.map((id) => { const s = stats.find((x) => x.product.id === id); if (!s) return null;
      return <Link key={id} to="/products/$id" params={{ id }} className="pressable w-40 shrink-0 rounded-[18px] bg-secondary p-4"><div className="truncate font-display text-[16px] font-semibold">{s.product.name}</div><div className="mt-1 text-[12px] text-muted-foreground">{s.occasions}× · every ~{s.interval ?? "?"}d</div><div className="mt-4 font-display text-xl font-semibold tabular">{money(s.last)}</div><div className="text-[11px] text-muted-foreground">last paid (historical)</div></Link>; })}</div>
  );
  if (b.type === "stats") return <div className={cn("grid gap-2", b.items.length > 2 ? "grid-cols-3" : "grid-cols-2")}>{b.items.map((s) => <Stat key={s.label} label={s.label} value={s.value} sub={s.sub} />)}</div>;
  if (b.type === "bars") return <Card><div className="mb-2 font-display text-[15px] font-semibold">{b.title}</div><HBars data={b.data} /></Card>;
  return <div className="rounded-[18px] bg-secondary p-4 text-[13px] leading-relaxed">{b.text}</div>;
}
