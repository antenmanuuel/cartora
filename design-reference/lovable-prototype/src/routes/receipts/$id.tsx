import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Pencil, Trash2, Share2, Download, MapPin, Clock, ReceiptText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/cartora/store";
import { discounts, lineTotal, subtotal, total } from "@/lib/cartora/analytics";
import { money, fmtDate, fmtTime } from "@/lib/cartora/format";
import { Screen, Card, MerchantAvatar, Confirm, List, Row, Empty } from "@/components/cartora/ui";
import { ReceiptEditor, splitIso, toIsoDate, type Draft } from "@/components/cartora/ReceiptEditor";
import { pageHead } from "@/lib/cartora/head";

export const Route = createFileRoute("/receipts/$id")({
  head: pageHead("Receipt", "Receipt details with products, categories, discounts, tax and totals."),
  component: ReceiptDetail,
});

function ReceiptDetail() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const r = useStore((s) => s.receipts.find((x) => x.id === id));
  const merchants = useStore((s) => s.merchants);
  const { deleteReceipt, saveReceipt } = useStore();
  const [edit, setEdit] = useState<Draft | null>(null);
  if (!r) return <Screen title="Receipt" back><Empty icon={ReceiptText} title="Receipt not found" text="It may have been deleted." /></Screen>;
  const m = merchants.find((x) => x.id === r.merchantId);

  const text = () => [`${m?.name} — ${fmtDate(r.date, { dateStyle: "medium" } as never)}`, ...r.items.map((i) => `${i.name} x${i.qty}  ${money(lineTotal(i), r.currency)}`), `Total ${money(total(r), r.currency)}`].join("\n");
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: `${m?.name} receipt`, text: text() }); } catch { /* cancelled */ } }
    else { await navigator.clipboard.writeText(text()); toast.success("Receipt copied to clipboard"); }
  };
  const exportCsv = () => {
    const csv = ["name,category,qty,unit_price,discount,line_total", ...r.items.map((i) => `"${i.name}",${i.category},${i.qty},${i.unitPrice},${i.discount},${lineTotal(i)}`), `,,,,tax,${r.tax}`, `,,,,tip,${r.tip}`, `,,,,total,${total(r)}`].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `receipt-${r.id}.csv`; a.click();
    toast.success("Exported as CSV");
  };

  if (edit) {
    return (
      <Screen title="Edit receipt" back right={<button className="text-[15px] font-semibold text-primary" onClick={() => {
        saveReceipt({ id: r.id, merchantName: edit.merchantName, location: edit.location, date: toIsoDate(edit.date, edit.time), currency: edit.currency, items: edit.items, tax: edit.tax, tip: edit.tip, ...(r.imageUrl ? { imageUrl: r.imageUrl } : {}), ...(r.isRefund ? { isRefund: true } : {}) });
        setEdit(null); toast.success("Receipt updated");
      }}>Save</button>}>
        <ReceiptEditor d={edit} set={setEdit} />
        <Button variant="secondary" className="w-full" onClick={() => setEdit(null)}>Cancel</Button>
      </Screen>
    );
  }

  return (
    <Screen title="Receipt" back right={<button aria-label="Edit" onClick={() => setEdit({ merchantName: m?.name ?? "", location: r.location, ...splitIso(r.date), currency: r.currency, items: r.items, tax: r.tax, tip: r.tip })} className="pressable p-2 text-primary"><Pencil className="size-5" /></button>}>
      <div className="flex flex-col items-center pt-2 text-center">
        <MerchantAvatar merchant={m} size={56} />
        <Link to="/merchants/$id" params={{ id: r.merchantId }} className="mt-3 text-lg font-semibold">{m?.name}</Link>
        <div className="figure-xl mt-1">{money(total(r), r.currency)}</div>
        {r.isRefund && <span className="mt-1 text-[13px] font-medium text-positive">Refund</span>}
        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
          <span className="flex items-center gap-1"><MapPin className="size-3.5" />{r.location}</span>
          <span className="flex items-center gap-1"><Clock className="size-3.5" />{fmtDate(r.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" })} · {fmtTime(r.date)}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[{ l: "Edit", i: Pencil, f: () => setEdit({ merchantName: m?.name ?? "", location: r.location, ...splitIso(r.date), currency: r.currency, items: r.items, tax: r.tax, tip: r.tip }) }, { l: "Share", i: Share2, f: share }, { l: "Export", i: Download, f: exportCsv }].map((a) => (
          <button key={a.l} onClick={a.f} className="pressable flex flex-col items-center gap-1 rounded-2xl border bg-card py-3 text-[12px] font-medium shadow-card"><a.i className="size-5 text-primary" />{a.l}</button>
        ))}
        <Confirm title="Delete receipt?" text="This removes it from your history and analytics. This can't be undone." onConfirm={() => { deleteReceipt(r.id); toast.success("Receipt deleted"); nav({ to: "/receipts" }); }}
          trigger={<button className="pressable flex flex-col items-center gap-1 rounded-2xl border bg-card py-3 text-[12px] font-medium text-destructive shadow-card"><Trash2 className="size-5" />Delete</button>} />
      </div>

      {r.imageUrl && <Card className="p-2"><img src={r.imageUrl} alt="Original receipt" className="max-h-80 w-full rounded-xl object-contain" /></Card>}

      <List>
        {r.items.map((i) => (
          <Row key={i.id} to={i.productId ? "/products/$id" : undefined} params={i.productId ? { id: i.productId } : undefined}
            title={i.name} subtitle={`${i.category} · ${i.qty} × ${money(i.unitPrice, r.currency)}${i.discount ? ` · −${money(i.discount, r.currency)} discount` : ""}`}
            right={<span className="text-[15px] font-medium tabular">{money(lineTotal(i), r.currency)}</span>} />
        ))}
      </List>

      <Card className="space-y-2 text-[15px]">
        {discounts(r) > 0 && <div className="flex justify-between text-positive"><span>Discounts</span><span className="tabular">−{money(discounts(r), r.currency)}</span></div>}
        <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular">{money(subtotal(r), r.currency)}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span className="tabular">{money(r.tax, r.currency)}</span></div>
        {r.tip > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Tip</span><span className="tabular">{money(r.tip, r.currency)}</span></div>}
        <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span className="tabular">{money(total(r), r.currency)}</span></div>
      </Card>
    </Screen>
  );
}
