import { useState } from "react";
import { ScanLine, PieChart, Sparkles, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/cartora/store";
import { cn } from "@/lib/utils";

const SLIDES = [
  { icon: ScanLine, title: "Every receipt, organized.", text: "Scan receipts from any store, café or independent shop. Cartora pulls out the merchant, products and totals for you." },
  { icon: PieChart, title: "Know where your money goes.", text: "See spending trends, compare merchants, break down categories and track the prices you've paid over time." },
  { icon: Sparkles, title: "Your shopping habits, understood.", text: "Get shopping lists built from what you actually buy, and ask questions about your spending in plain language." },
];

export function Onboarding() {
  const [i, setI] = useState(0);
  const [mode, setMode] = useState<"slides" | "signin" | "create">("slides");
  const [name, setName] = useState("");
  const signIn = useStore((s) => s.signIn);
  const s = SLIDES[i]!;

  if (mode !== "slides") {
    return (
      <div className="flex min-h-dvh flex-col px-6 pb-10 pt-[max(env(safe-area-inset-top),1rem)]">
        <div className="font-display text-[22px] font-bold tracking-[-0.04em]">cartora<span className="text-accent">.</span></div>
        <button onClick={() => setMode("slides")} className="mt-8 min-h-11 self-start text-sm font-semibold text-primary">← Back</button>
        <div className="mt-8 h-1 w-8 bg-accent" />
        <h1 className="title-lg mt-5">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted-foreground">Sign-in is simulated in this prototype — any details work.</p>
        <div className="mt-9 space-y-3">
          {mode === "create" && <Input aria-label="Your name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className="h-13 rounded-2xl bg-secondary" />}
          <Input aria-label="Email" placeholder="Email" type="email" defaultValue="alex@example.com" className="h-13 rounded-2xl bg-secondary" />
          <Input aria-label="Password" placeholder="Password" type="password" defaultValue="password" className="h-13 rounded-2xl bg-secondary" />
        </div>
        <Button size="lg" className="mt-6 h-13 rounded-full text-[15px] shadow-glass" onClick={() => signIn("account", name || undefined)}>
          {mode === "signin" ? "Sign in" : "Create account"}<ArrowRight />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col px-5 pb-8 pt-[max(env(safe-area-inset-top),1rem)]">
      <div className="flex items-center justify-between py-2">
        <div className="font-display text-[22px] font-bold tracking-[-0.04em]">cartora<span className="text-accent">.</span></div>
        <span className="font-display text-[12px] font-semibold tracking-[0.12em] text-muted-foreground">0{i + 1} / 03</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="flex flex-1 flex-col justify-center py-8">
          <div className="relative flex aspect-[1.08] w-full items-end overflow-hidden rounded-[30px] bg-primary p-7 text-primary-foreground">
            <div className="absolute right-6 top-6 font-display text-[72px] font-semibold leading-none tracking-[-0.08em] text-primary-foreground/10">0{i + 1}</div>
            <div className="absolute left-7 top-7 h-2 w-12 bg-accent-bright" />
            <div className="flex size-24 items-center justify-center rounded-[26px] bg-primary-foreground text-primary"><s.icon className="size-11" strokeWidth={1.7} /></div>
            <div className="absolute -bottom-16 -right-12 size-48 rounded-full border-[34px] border-accent-bright/80" />
          </div>
          <h1 className="mt-9 max-w-[350px] font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.055em]">{s.title}</h1>
          <p className="mt-4 max-w-[350px] text-[15px] leading-relaxed text-muted-foreground">{s.text}</p>
        </motion.div>
      </AnimatePresence>
      <div className="mb-5 flex gap-1.5">
        {SLIDES.map((_, k) => <button key={k} aria-label={`Slide ${k + 1}`} onClick={() => setI(k)} className="flex h-11 min-w-11 items-center"><span className={cn("block h-1 rounded-full transition-all", k === i ? "w-9 bg-primary" : "w-4 bg-border")} /></button>)}
      </div>
      <Button size="lg" className="h-13 rounded-full text-[15px] shadow-glass" onClick={() => (i < 2 ? setI(i + 1) : setMode("create"))}>
        {i < 2 ? "Continue" : "Get started"} <ArrowRight />
      </Button>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="secondary" className="glass-control h-12 rounded-full" onClick={() => setMode("signin")}>Sign in</Button>
        <Button variant="secondary" className="glass-control h-12 rounded-full" onClick={() => setMode("create")}>Create account</Button>
      </div>
      <button onClick={() => signIn("demo")} className="mt-3 min-h-11 text-sm font-semibold text-primary">Explore in demo mode</button>
    </div>
  );
}
