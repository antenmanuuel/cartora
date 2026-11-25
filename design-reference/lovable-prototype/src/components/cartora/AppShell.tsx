import { Link, useLocation } from "@tanstack/react-router";
import { Home, Receipt, BarChart3, ListChecks, Sparkles, ScanLine } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import { useStore } from "@/lib/cartora/store";
import { cn } from "@/lib/utils";
import { Onboarding } from "./Onboarding";
import { Toaster } from "@/components/ui/sonner";

const TABS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/receipts", label: "Receipts", icon: Receipt },
  { to: "/scan", label: "Scan", icon: ScanLine, scan: true },
  { to: "/analytics", label: "Insights", icon: BarChart3 },
  { to: "/lists", label: "Lists", icon: ListChecks },
  { to: "/assistant", label: "Assistant", icon: Sparkles },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useStore((s) => s.hydrated);
  const session = useStore((s) => s.session);
  const theme = useStore((s) => s.settings.theme);
  const { pathname } = useLocation();

  useEffect(() => { void useStore.persist.rehydrate(); }, []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname, session]);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && mq.matches));
    apply(); mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  const hideTabs = pathname.startsWith("/scan");
  return (
    <div className="min-h-dvh bg-secondary dark:bg-background">
      <div className="app-canvas relative mx-auto min-h-dvh w-full max-w-[460px] sm:border-x">
        {!hydrated ? (
          <div className="flex min-h-dvh items-center justify-center"><div className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" /></div>
        ) : !session ? (
          <Onboarding />
        ) : (
          <>
            <main>{children}</main>
            {!hideTabs && (
              <nav aria-label="Main navigation" className="glass-panel fixed bottom-[max(env(safe-area-inset-bottom),0.75rem)] left-1/2 z-40 w-[calc(100%-24px)] max-w-[436px] -translate-x-1/2 rounded-[26px]">
                <div className="grid grid-cols-6 px-1 py-1.5">
                  {TABS.map((t) => {
                    const active = t.to === "/" ? pathname === "/" : pathname.startsWith(t.to);
                    if ("scan" in t) return (
                      <Link key={t.to} to={t.to} aria-label="Scan receipt" className="relative flex min-h-[52px] flex-col items-center justify-center gap-1 text-[9px] font-semibold text-muted-foreground">
                        <t.icon className="z-10 size-[20px] text-accent" strokeWidth={2.2} />
                        <span className="z-10">{t.label}</span>
                      </Link>
                    );
                    return (
                      <Link key={t.to} to={t.to} className={cn("relative flex min-h-[52px] flex-col items-center justify-center gap-1 text-[9px] font-semibold transition-colors", active ? "text-primary" : "text-muted-foreground")}>
                        {active && <motion.span layoutId="active-tab" className="absolute top-0 h-8 w-12 rounded-full border border-primary/10 bg-primary/10" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                        <t.icon className="z-10 size-[20px]" strokeWidth={active ? 2.5 : 1.8} />
                        <span className="z-10">{t.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </nav>
            )}
          </>
        )}
      </div>
      <Toaster position="top-center" />
    </div>
  );
}
