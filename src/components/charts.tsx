"use client";
import { useId } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, ChartPie, TrendingUp } from "lucide-react";

export const CHART_COLORS = ["#65d61e", "#2f8f10", "#0b5132", "#b7f34a", "#f59e0b", "#0ea5e9", "#a78bfa"];
const GRADIENTS: [string, string][] = [
  ["#b7f34a", "#65d61e"], ["#65d61e", "#2f8f10"], ["#2f8f10", "#0b5132"],
  ["#d9f99d", "#84cc16"], ["#fcd34d", "#f59e0b"], ["#7dd3fc", "#0ea5e9"], ["#c4b5fd", "#8b5cf6"],
];
type Datum = { name: string; value: number };
const fmt = (v: number) => v.toLocaleString("en-IN");

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { name?: string; value?: number; payload?: Datum }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="rounded-2xl border border-white/15 bg-[#06281a]/95 px-4 py-3 shadow-[0_24px_50px_-20px_rgba(6,40,26,.9)] backdrop-blur">
      <p className="text-[11px] font-black uppercase tracking-[.18em] text-nest-300">{label || p.payload?.name || p.name}</p>
      <p className="mt-1 text-2xl font-black tracking-tight text-white">{fmt(Number(p.value || 0))}</p>
    </div>
  );
}
function PanelShell({ title, data, icon, children, footer }: { title: string; data: Datum[]; icon: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="card depth-card chart-card shine group overflow-hidden p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-nest-400/15 blur-3xl transition duration-700 group-hover:bg-nest-400/25" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grad-bg grid h-11 w-11 place-items-center rounded-2xl text-white shadow-lg">{icon}</span>
          <div><h3 className="text-lg font-black tracking-tight">{title}</h3>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total <span className="font-black text-nest-700 dark:text-nest-300">{fmt(total)}</span> · live data</p></div>
        </div>
        <span className="chip">Live</span>
      </div>
      {data.length && total > 0 ? <><div className="relative mt-5 h-72">{children}</div>{footer}</>
        : <div className="relative mt-5 grid h-72 place-items-center rounded-3xl border border-dashed border-emerald-900/15 bg-nest-50/60 text-center dark:border-white/10 dark:bg-white/5">
            <div><p className="font-black">No data yet</p><p className="mt-1 text-sm text-slate-500">Real activity will appear here automatically.</p></div></div>}
    </div>
  );
}
const axis = { fontSize: 12, fontWeight: 700, tickLine: false, axisLine: false } as const;

export function BarPanel({ title, data }: { title: string; data: Datum[] }) {
  const uid = useId().replace(/[:]/g, "");
  return (
    <PanelShell title={title} data={data} icon={<BarChart3 size={19} />}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 8, left: -14, bottom: 0 }} barCategoryGap="28%">
          <defs>{GRADIENTS.map(([a, b], i) => (
            <linearGradient key={i} id={`bar-${uid}-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={b} />
            </linearGradient>))}</defs>
          <CartesianGrid vertical={false} strokeDasharray="4 6" stroke="#0b5132" opacity={0.14} />
          <XAxis dataKey="name" {...axis} tick={{ fill: "#64748b" }} interval={0} />
          <YAxis {...axis} allowDecimals={false} tick={{ fill: "#94a3b8" }} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "#65d61e", opacity: 0.08, radius: 14 }} />
          <Bar dataKey="value" radius={[14, 14, 6, 6]} maxBarSize={56} animationDuration={1100} animationEasing="ease-out">
            {data.map((_, i) => <Cell key={i} fill={`url(#bar-${uid}-${i % GRADIENTS.length})`} />)}
            <LabelList dataKey="value" position="top" formatter={(v) => fmt(Number(v || 0))} style={{ fontSize: 12, fontWeight: 900, fill: "#2f8f10" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </PanelShell>
  );
}
export function AreaPanel({ title, data }: { title: string; data: Datum[] }) {
  const uid = useId().replace(/[:]/g, "");
  return (
    <PanelShell title={title} data={data} icon={<TrendingUp size={19} />}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 24, right: 12, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#65d61e" stopOpacity={0.65} />
              <stop offset="55%" stopColor="#65d61e" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#65d61e" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id={`line-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0b5132" /><stop offset="55%" stopColor="#2f8f10" /><stop offset="100%" stopColor="#84cc16" />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="4 6" stroke="#0b5132" opacity={0.14} />
          <XAxis dataKey="name" {...axis} tick={{ fill: "#64748b" }} />
          <YAxis {...axis} tick={{ fill: "#94a3b8" }} tickFormatter={(v: number) => fmt(v)} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#65d61e", strokeWidth: 1.5, strokeDasharray: "5 5" }} />
          <Area type="monotone" dataKey="value" stroke={`url(#line-${uid})`} strokeWidth={3.5} fill={`url(#area-${uid})`}
            dot={{ r: 4.5, fill: "#fff", stroke: "#2f8f10", strokeWidth: 2.5 }}
            activeDot={{ r: 7, fill: "#65d61e", stroke: "#fff", strokeWidth: 3 }}
            animationDuration={1300} animationEasing="ease-out" />
        </AreaChart>
      </ResponsiveContainer>
    </PanelShell>
  );
}
export function PiePanel({ title, data }: { title: string; data: Datum[] }) {
  const uid = useId().replace(/[:]/g, "");
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <PanelShell title={title} data={data} icon={<ChartPie size={19} />}
      footer={<div className="relative mt-2 flex flex-wrap justify-center gap-2">
        {data.map((d, i) => (
          <span key={d.name} className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 px-3 py-1.5 text-xs font-bold shadow-sm dark:border-white/10 dark:bg-white/5">
            <span className="h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-white/20" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
            {d.name} · {fmt(d.value)}{total ? ` (${Math.round((d.value / total) * 100)}%)` : ""}
          </span>))}
      </div>}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <defs>{GRADIENTS.map(([a, b], i) => (
            <linearGradient key={i} id={`pie-${uid}-${i}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={b} />
            </linearGradient>))}</defs>
          <Tooltip content={<ChartTooltip />} />
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={4}
            cornerRadius={10} stroke="transparent" animationDuration={1200} animationEasing="ease-out">
            {data.map((_, i) => <Cell key={i} fill={`url(#pie-${uid}-${i % GRADIENTS.length})`} />)}
          </Pie>
          <text x="50%" y="47%" textAnchor="middle" style={{ fontSize: 30, fontWeight: 900, fill: "currentColor" }}>{fmt(total)}</text>
          <text x="50%" y="56%" textAnchor="middle" style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, fill: "#94a3b8" }}>TOTAL</text>
        </PieChart>
      </ResponsiveContainer>
    </PanelShell>
  );
}
