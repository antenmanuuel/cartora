import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { X, Zap, ZapOff, Image as ImageIcon, Check, Loader2, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/cartora/store";
import { simulateOcr, OCR_STAGES, type OcrDraft } from "@/lib/cartora/mock-ocr";
import { norm } from "@/lib/cartora/format";
import { ReceiptEditor, splitIso, toIsoDate, type Draft } from "@/components/cartora/ReceiptEditor";
import { SimBadge } from "@/components/cartora/ui";
import { pageHead } from "@/lib/cartora/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/scan")({
  head: pageHead("Scan receipt", "Capture a receipt from any merchant and review the extracted purchase details."),
  component: Scan,
});

function Scan() {
  const nav = useNavigate();
  const merchants = useStore((s) => s.merchants);
  const saveReceipt = useStore((s) => s.saveReceipt);
  const [step, setStep] = useState<"camera" | "processing" | "review">("camera");
  const [flash, setFlash] = useState(false);
  const [image, setImage] = useState<string | undefined>();
  const [stage, setStage] = useState(0);
  const [ocr, setOcr] = useState<OcrDraft | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const start = (img?: string) => { setImage(img); setStage(0); setStep("processing"); };
  useEffect(() => {
    if (step !== "processing") return;
    if (stage >= OCR_STAGES.length) {
      const o = simulateOcr(); setOcr(o);
      setDraft({ merchantName: o.merchantName, location: o.location, ...splitIso(o.date), currency: o.currency, items: o.items, tax: o.tax, tip: o.tip });
      setStep("review"); return;
    }
    const t = setTimeout(() => setStage((s) => s + 1), 650);
    return () => clearTimeout(t);
  }, [step, stage]);

  const known = draft ? merchants.some((m) => norm(m.name) === norm(draft.merchantName)) : true;

  const save = () => {
    if (!draft || !ocr) return;
    if (!draft.merchantName.trim()) { toast.error("Add a merchant name first"); return; }
    if (!draft.items.length) { toast.error("Add at least one product"); return; }
    const id = saveReceipt({ merchantName: draft.merchantName, merchantKind: ocr.merchantKind, location: draft.location, date: toIsoDate(draft.date, draft.time), currency: draft.currency, items: draft.items.map(({ uncertain: _u, ...it }) => it), tax: draft.tax, tip: draft.tip, ...(image ? { imageUrl: image } : {}) });
    toast.success(known ? "Receipt saved" : `Receipt saved · ${draft.merchantName} added to your merchants`);
    nav({ to: "/receipts/$id", params: { id }, replace: true });
  };

  if (step === "camera") {
    return (
      <div className="flex min-h-dvh flex-col bg-foreground text-background dark:bg-black dark:text-foreground">
        <div className="flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),1rem)]">
          <button aria-label="Close" onClick={() => nav({ to: "/" })} className="pressable flex size-11 items-center justify-center rounded-full bg-background/15"><X className="size-5" /></button>
          <SimBadge>Simulated camera</SimBadge>
          <button aria-label="Toggle flash" onClick={() => setFlash(!flash)} className="pressable flex size-11 items-center justify-center rounded-full bg-background/15">{flash ? <Zap className="size-5 text-accent-bright" /> : <ZapOff className="size-5" />}</button>
        </div>
        <div className="relative mx-8 my-6 flex-1 rounded-3xl border-2 border-dashed border-background/40 dark:border-foreground/30">
          {["left-0 top-0 border-l-4 border-t-4 rounded-tl-3xl", "right-0 top-0 border-r-4 border-t-4 rounded-tr-3xl", "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-3xl", "bottom-0 right-0 border-b-4 border-r-4 rounded-br-3xl"].map((c) => <span key={c} className={cn("absolute size-10 border-accent-bright", c)} />)}
          <div className="scan-line absolute inset-x-4 h-0.5 bg-accent-bright shadow-float" />
          <div className="absolute inset-0 flex items-center justify-center px-8 text-center text-sm opacity-80">Place the receipt flat inside the frame. Works with any store, café or restaurant.</div>
        </div>
        <div className="flex items-center justify-around px-8 pb-[max(env(safe-area-inset-bottom),2rem)]">
          <button aria-label="Import from photos" onClick={() => file.current?.click()} className="pressable flex size-12 items-center justify-center rounded-xl bg-background/15"><ImageIcon className="size-5" /></button>
          <button aria-label="Capture" onClick={() => start()} className="pressable flex size-20 items-center justify-center rounded-full border-4 border-background/80 dark:border-foreground/70"><span className="size-16 rounded-full bg-background dark:bg-foreground" /></button>
          <span className="size-12" />
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => start(String(r.result)); r.readAsDataURL(f); }} />
        </div>
      </div>
    );
  }

  if (step === "processing") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-8">
        {image ? <img src={image} alt="Receipt" className="mb-8 h-40 rounded-xl object-cover shadow-card" /> : <div className="mb-8 h-40 w-28 rounded-xl border bg-card shadow-card" />}
        <h1 className="section-title mb-1">Processing receipt</h1>
        <p className="mb-6 text-[13px] text-muted-foreground">Simulated extraction — no real OCR is connected.</p>
        <ul className="w-full max-w-xs space-y-3" aria-live="polite">
          {OCR_STAGES.map((s, i) => (
            <li key={s} className={cn("flex items-center gap-3 text-[15px]", i > stage && "text-muted-foreground")}>
              {i < stage ? <Check className="size-5 text-accent" /> : i === stage ? <Loader2 className="size-5 animate-spin text-primary" /> : <span className="size-5 rounded-full border" />}
              {s}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-32">
      <header className="sticky top-0 z-30 flex h-12 items-center justify-between bg-background/85 px-4 backdrop-blur-xl">
        <button onClick={() => nav({ to: "/" })} className="text-[15px] text-primary">Cancel</button>
        <span className="text-[15px] font-semibold">Review receipt</span>
        <SimBadge>OCR</SimBadge>
      </header>
      <div className="space-y-4 px-4">
        <div className="flex items-center gap-3 rounded-2xl bg-accent-soft p-3">
          {image ? <img src={image} alt="Receipt" className="h-16 w-12 rounded-lg object-cover" /> : <div className="h-16 w-12 rounded-lg border bg-card" />}
          <div className="text-[13px]">
            <div className="font-semibold">Detected: {ocr?.merchantName}</div>
            <div className="text-muted-foreground">Confidence {Math.round((ocr?.confidence ?? 0) * 100)}% · {known ? "Known merchant" : "New merchant — confirm or correct the name"}</div>
          </div>
        </div>
        {draft && <ReceiptEditor d={draft} set={setDraft} merchantWarn={!known} />}
      </div>
      <div className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-[440px] -translate-x-1/2 gap-2 border-t bg-tabbar p-4 pb-[max(env(safe-area-inset-bottom),1rem)] backdrop-blur-xl">
        <Button variant="secondary" className="h-12 flex-1 rounded-xl" onClick={() => setStep("camera")}><RotateCcw className="size-4" /> Rescan</Button>
        <Button className="h-12 flex-[2] rounded-xl" onClick={save}>Save receipt</Button>
      </div>
    </div>
  );
}
