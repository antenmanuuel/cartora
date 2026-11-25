import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/cartora/store";
import { total } from "@/lib/cartora/analytics";
import { Screen, Card, Section, Segmented, Chip, Confirm } from "@/components/cartora/ui";
import { BudgetList } from "@/components/cartora/Budgets";
import { pageHead } from "@/lib/cartora/head";

export const Route = createFileRoute("/settings")({
  head: pageHead("Settings", "Profile, preferences, appearance, budgets and data management."),
  component: SettingsPage,
});

const DIETS = ["Dairy-free", "Vegetarian", "Vegan", "Gluten-free", "High-protein", "Nut-free"];

function SettingsPage() {
  const { settings: s, updateSettings, merchants, receipts, signOut, resetData, clearReceipts, setChat, session } = useStore();
  const nav = useNavigate();
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const row = "flex items-center justify-between py-3 text-[15px]";
  const exportData = () => {
    const csv = ["id,date,merchant,location,currency,total", ...receipts.map((r) => `${r.id},${r.date},"${merchants.find((m) => m.id === r.merchantId)?.name}","${r.location}",${r.currency},${total(r)}`)].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "cartora-receipts.csv"; a.click(); toast.success("Exported receipts");
  };
  return (
    <Screen title="Settings" back>
      <Section title="Profile">
        <Card className="space-y-2">
          <Input aria-label="Name" value={s.name} onChange={(e) => updateSettings({ name: e.target.value })} className="h-11 rounded-xl" />
          <Input aria-label="Email" value={s.email} onChange={(e) => updateSettings({ email: e.target.value })} className="h-11 rounded-xl" />
          <div className="text-[12px] text-muted-foreground">{session?.mode === "demo" ? "Demo mode" : "Simulated account"} — nothing leaves this device.</div>
        </Card>
      </Section>
      <Section title="Appearance"><Segmented value={s.theme} onChange={(theme) => updateSettings({ theme })} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "System" }]} /></Section>
      <Section title="Preferred merchants"><div className="flex flex-wrap gap-2">{merchants.map((m) => <Chip key={m.id} active={s.preferredMerchants.includes(m.id)} onClick={() => updateSettings({ preferredMerchants: toggle(s.preferredMerchants, m.id) })}>{m.name}</Chip>)}</div></Section>
      <Section title="Dietary & shopping preferences"><div className="flex flex-wrap gap-2">{DIETS.map((d) => <Chip key={d} active={s.dietary.includes(d)} onClick={() => updateSettings({ dietary: toggle(s.dietary, d) })}>{d}</Chip>)}</div><p className="text-[12px] text-muted-foreground">Dairy-free is applied automatically to assistant-generated lists.</p></Section>
      <Section title="Currency"><select aria-label="Currency" value={s.currency} onChange={(e) => updateSettings({ currency: e.target.value })} className="h-11 w-full rounded-xl border bg-card px-3">{["USD", "CAD", "EUR", "GBP", "INR", "MXN"].map((c) => <option key={c}>{c}</option>)}</select></Section>
      <Section title="Budgets"><BudgetList /></Section>
      <Section title="Notifications">
        <Card className="divide-y py-0">
          {([["restock", "Restock reminders"], ["budget", "Budget alerts"], ["weekly", "Weekly summary"]] as const).map(([k, l]) => (
            <label key={k} className={row}>{l}<Switch checked={s.notifications[k]} onCheckedChange={(v) => updateSettings({ notifications: { ...s.notifications, [k]: v } })} /></label>
          ))}
        </Card>
      </Section>
      <Section title="Privacy & data">
        <Card className="divide-y py-0">
          <label className={row}>Share anonymous usage<Switch checked={s.shareAnalytics} onCheckedChange={(v) => updateSettings({ shareAnalytics: v })} /></label>
          <button onClick={exportData} className={`${row} w-full text-primary`}>Export my data (CSV)</button>
          <Confirm title="Clear AI conversations?" text="Your assistant history will be removed." action="Clear" onConfirm={() => { setChat([]); toast("Conversations cleared"); }} trigger={<button className={`${row} w-full`}>Clear AI conversations</button>} />
          <Confirm title="Delete all receipts?" text="All receipts and their analytics will be removed from this device." onConfirm={() => { clearReceipts(); toast("Receipts deleted"); }} trigger={<button className={`${row} w-full text-destructive`}>Delete all receipts</button>} />
          <Confirm title="Restore sample data?" text="Replaces your receipts, lists and budgets with the demo dataset." action="Restore" onConfirm={() => { resetData(); toast.success("Sample data restored"); }} trigger={<button className={`${row} w-full`}>Restore sample data</button>} />
        </Card>
      </Section>
      <Card className="divide-y py-0">
        <button onClick={() => { signOut(); nav({ to: "/" }); }} className={`${row} w-full`}>Sign out</button>
        <Confirm title="Delete account?" text="This simulated account and all local data will be erased." onConfirm={() => { resetData(); setChat([]); signOut(); nav({ to: "/" }); }} trigger={<button className={`${row} w-full text-destructive`}>Delete account</button>} />
      </Card>
    </Screen>
  );
}
