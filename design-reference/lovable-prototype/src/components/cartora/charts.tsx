import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { money } from "@/lib/cartora/format";

const tip = { contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12, color: "var(--popover-foreground)" }, cursor: { fill: "var(--muted)" } };
export const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)"];

export function TrendChart({ data, kind = "bar", prev, height = 180, selected, onSelect }: { data: { label: string; value: number }[]; kind?: "bar" | "line"; prev?: { value: number }[]; height?: number; selected?: number; onSelect?: (i: number) => void }) {
  const merged = data.map((d, i) => ({ ...d, prev: prev?.[i]?.value }));
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {kind === "bar" ? (
          <BarChart data={merged} margin={{ left: -18, right: 4, top: 8 }} onClick={(e) => e && typeof e.activeTooltipIndex === "number" && onSelect?.(e.activeTooltipIndex)}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={10} stroke="var(--muted-foreground)" interval="preserveStartEnd" />
            <YAxis tickLine={false} axisLine={false} fontSize={10} stroke="var(--muted-foreground)" tickFormatter={(v) => `$${v}`} />
            <Tooltip {...tip} formatter={(v: number, n) => [money(v), n === "prev" ? "Previous period" : "Spending"]} />
            {prev && <Bar dataKey="prev" fill="var(--muted-foreground)" fillOpacity={0.25} radius={[4, 4, 0, 0]} />}
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {merged.map((_, i) => <Cell key={i} fill={selected === undefined || selected === i ? "var(--primary)" : "var(--chart-1)"} fillOpacity={selected === undefined || selected === i ? 1 : 0.5} />)}
            </Bar>
          </BarChart>
        ) : (
          <LineChart data={merged} margin={{ left: -18, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={10} stroke="var(--muted-foreground)" interval="preserveStartEnd" />
            <YAxis tickLine={false} axisLine={false} fontSize={10} stroke="var(--muted-foreground)" tickFormatter={(v) => `$${v}`} />
            <Tooltip {...tip} cursor={{ stroke: "var(--border)" }} formatter={(v: number, n) => [money(v), n === "prev" ? "Previous period" : "Spending"]} />
            {prev && <Line dataKey="prev" stroke="var(--muted-foreground)" strokeDasharray="4 4" dot={false} strokeWidth={1.5} />}
            <Line dataKey="value" stroke="var(--chart-1)" strokeWidth={2.5} dot={{ r: 2.5 }} activeDot={{ r: 5 }} />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export function PriceChart({ data, height = 160 }: { data: { label: string; price: number }[]; height?: number }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: -14, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={10} stroke="var(--muted-foreground)" interval="preserveStartEnd" />
          <YAxis domain={["auto", "auto"]} tickLine={false} axisLine={false} fontSize={10} stroke="var(--muted-foreground)" tickFormatter={(v) => `$${Number(v).toFixed(0)}`} />
          <Tooltip {...tip} cursor={{ stroke: "var(--border)" }} formatter={(v: number) => [money(v), "Price paid"]} />
            <Line dataKey="price" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Donut({ data, onSelect, center }: { data: { name: string; value: number }[]; onSelect?: (name: string) => void; center?: React.ReactNode }) {
  return (
    <div className="relative h-52">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="none" onClick={(d) => onSelect?.(d.name as string)} className="cursor-pointer">
            {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
          </Pie>
          <Tooltip {...tip} formatter={(v: number) => money(v)} />
        </PieChart>
      </ResponsiveContainer>
      {center && <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>}
    </div>
  );
}

export function HBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.label}>
          <div className="flex justify-between text-[13px]"><span className="truncate">{d.label}</span><span className="font-medium tabular">{money(d.value)}</span></div>
          <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-accent" style={{ width: `${(d.value / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}
