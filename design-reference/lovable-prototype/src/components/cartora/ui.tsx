import { Link, useRouter } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { initials, money, fmtDate } from "@/lib/cartora/format";
import type { Merchant, Receipt } from "@/lib/cartora/types";
import { total } from "@/lib/cartora/analytics";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function Screen({ title, large = true, back, right, children, className }: { title?: string; large?: boolean; back?: boolean; right?: ReactNode; children: ReactNode; className?: string }) {
  const router = useRouter();
  return (
    <div className={cn("min-h-dvh pb-36", className)}>
      <header className="sticky top-[env(safe-area-inset-top)] z-30 mx-3 pt-2">
        <div className="glass-panel flex h-12 items-center justify-between rounded-full px-2">
          <div className="flex min-w-16 items-center">
            {back && (
              <button aria-label="Back" onClick={() => router.history.back()} className="pressable -ml-2 flex min-h-11 items-center px-2 text-primary">
                <ChevronLeft className="size-6" /><span className="text-[14px] font-medium">Back</span>
              </button>
            )}
            {!back && <Link to="/" className="font-display text-[18px] font-bold tracking-[-0.04em]">cartora<span className="text-accent">.</span></Link>}
          </div>
          {(!large || back) && title && <div className="truncate px-2 font-display text-[16px] font-semibold tracking-[-0.02em]">{title}</div>}
          <div className="flex min-w-16 items-center justify-end gap-1">{right}</div>
        </div>
      </header>
      {large && !back && title && <div className="px-5 pb-6 pt-5"><div className="mb-2 h-1 w-7 rounded-full bg-accent" /><h1 className="title-lg">{title}</h1></div>}
      <div className="space-y-8 px-5">{children}</div>
    </div>
  );
}

export function Card({ children, className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[26px] border border-glass-border bg-card/75 p-5 shadow-glass backdrop-blur-xl", className)} {...p}>{children}</div>;
}

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex min-h-8 items-center justify-between gap-3"><h2 className="section-title">{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export function SeeAll({ to, label = "See all" }: { to: string; label?: string }) {
  return <Link to={to} className="inline-flex min-h-11 items-center px-1.5 text-[13px] font-semibold text-primary">{label}</Link>;
}

const AV = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-chart-6"];
export function MerchantAvatar({ merchant, name, size = 44 }: { merchant?: Merchant; name?: string; size?: number }) {
  const n = merchant?.name ?? name ?? "?";
  const idx = [...n].reduce((s, c) => s + c.charCodeAt(0), 0) % AV.length;
  return (
    <div style={{ width: size, height: size }} className={cn("flex shrink-0 items-center justify-center rounded-[14px] font-display text-[12px] font-bold tracking-[-0.02em] text-on-fill", AV[idx])}>
      {initials(n)}
    </div>
  );
}

export function IconTile({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return <div className={cn("glass-control flex size-10 shrink-0 items-center justify-center rounded-[14px] text-primary", className)}><Icon className="size-5" /></div>;
}

export function Segmented<T extends string>({ value, onChange, options, className, inverse = false }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; className?: string; inverse?: boolean }) {
  return (
    <div role="tablist" className={cn("flex rounded-full p-1", inverse ? "border border-primary-foreground/15 bg-primary-foreground/10" : "glass-control", className)}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cn("flex min-h-10 flex-1 items-center justify-center rounded-full px-2 text-[12px] font-semibold transition-all", value === o.value ? inverse ? "bg-primary-foreground text-primary shadow-sm" : "bg-card text-foreground shadow-sm" : inverse ? "text-primary-foreground/70" : "text-muted-foreground")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Progress({ value, className }: { value: number; className?: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-muted", className)}>
      <div className={cn("h-full rounded-full transition-all duration-500", value > 1 ? "bg-destructive" : value > 0.85 ? "bg-warning" : "bg-primary")} style={{ width: `${v * 100}%` }} />
    </div>
  );
}

export function Delta({ cur, prev, invert = true, className }: { cur: number; prev: number; invert?: boolean; className?: string }) {
  if (!prev) return <span className={cn("text-xs text-muted-foreground", className)}>No prior data</span>;
  const d = (cur - prev) / prev;
  const good = invert ? d <= 0 : d >= 0;
  return <span className={cn("text-xs font-semibold tabular", good ? "text-positive" : "text-destructive", className)}>{d >= 0 ? "↑" : "↓"} {Math.abs(d * 100).toFixed(0)}% vs previous</span>;
}

export function Row({ to, params, onClick, left, title, subtitle, right, className }: { to?: string; params?: Record<string, string>; onClick?: () => void; left?: ReactNode; title: ReactNode; subtitle?: ReactNode; right?: ReactNode; className?: string }) {
  const inner = (
    <>
      {left}
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-medium">{title}</div>
        {subtitle && <div className="mt-0.5 truncate text-[12px] text-muted-foreground">{subtitle}</div>}
      </div>
      {right && <div className="text-right">{right}</div>}
      {(to || onClick) && <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" />}
    </>
  );
  const cls = cn("pressable flex w-full min-h-11 items-center gap-3 py-4 text-left", className);
  if (to) return <Link to={to} params={params as never} className={cls}>{inner}</Link>;
  if (onClick) return <button onClick={onClick} className={cls}>{inner}</button>;
  return <div className={cls}>{inner}</div>;
}

export function ReceiptRow({ r, merchant }: { r: Receipt; merchant?: Merchant }) {
  const n = r.items.reduce((s, i) => s + Math.abs(i.qty > 0 && i.qty < 1.5 ? 1 : Math.round(Math.abs(i.qty)) || 1), 0);
  return (
    <Row to="/receipts/$id" params={{ id: r.id }} left={<MerchantAvatar merchant={merchant} />}
      title={<span className="font-semibold">{merchant?.name ?? "Unknown"}</span>} subtitle={`${fmtDate(r.date, { weekday: "short", month: "short", day: "numeric" })} · ${n} item${n === 1 ? "" : "s"}${r.isRefund ? " · Refund" : ""}`}
      right={<span className={cn("font-display text-[16px] font-semibold tracking-[-0.025em] tabular", r.isRefund && "text-positive")}>{money(total(r), r.currency)}</span>} />
  );
}

export function List({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("divide-y divide-border/70 rounded-[22px] border border-glass-border bg-card/55 px-4 shadow-glass backdrop-blur-xl", className)}>{children}</div>;
}

export function Empty({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 border-y border-border/80 py-12">
      <IconTile icon={Icon} className="size-14 rounded-[18px]" />
      <div className="mt-2 font-display text-xl font-semibold tracking-[-0.03em]">{title}</div>
      {text && <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Confirm({ trigger, title, text, action = "Delete", onConfirm }: { trigger: ReactNode; title: string; text: string; action?: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="max-w-[340px] rounded-[24px]">
        <AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{text}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Chip({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button onClick={onClick} className={cn("pressable inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-[13px] font-semibold", active ? "border-primary bg-primary text-primary-foreground" : "glass-control text-foreground")}>
      {children}
    </button>
  );
}

export function SimBadge({ children = "Simulated" }: { children?: ReactNode }) {
  return <span className="glass-control inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-secondary-foreground">{children}</span>;
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="glass-control min-h-[104px] rounded-[20px] p-4">
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</div>
      <div className="mt-2 font-display text-[22px] font-semibold tracking-[-0.04em] tabular">{value}</div>
      {sub && <div className="mt-1 text-[11px] text-muted-foreground">{sub}</div>}
    </div>
  );
}
