"use client";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BadgeCheck, Bell, CalendarCheck2, CircleDollarSign, CreditCard, LayoutDashboard, LogOut, Menu, ReceiptText, ShieldCheck, Trophy, UserRound, Users, Wallet, X } from "lucide-react";
import { apiGet, apiPatch, apiPost, apiPut, apiTry, asList } from "@/lib/api";
import { bookingPlayerName, bookingTurfTitle, fmtDate, money, personName, titleCase, type Booking, type NotificationItem, type Payment, type Role } from "@/lib/types";
import { PrivateRoute, useAuth } from "./AuthProvider";
import { Logo } from "./Navbar";
import { EmptyState, ErrorState, StatusBadge } from "./ui";

export const MENUS: Record<Role, [string, string][]> = {
  player: [["Overview", "/dashboard/player"], ["My bookings", "/dashboard/player/bookings"], ["Payments", "/dashboard/player/payments"], ["Notifications", "/dashboard/player/notifications"], ["Profile", "/dashboard/player/profile"]],
  owner: [["Overview", "/dashboard/owner"], ["My turfs", "/dashboard/owner/turfs"], ["Booking requests", "/dashboard/owner/requests"], ["Payments", "/dashboard/owner/payments"], ["Income", "/dashboard/owner/income"], ["Notifications", "/dashboard/owner/notifications"], ["Profile", "/dashboard/owner/profile"]],
  admin: [["Overview", "/dashboard/admin"], ["Users", "/dashboard/admin/users"], ["Turf approvals", "/dashboard/admin/approvals"], ["All bookings", "/dashboard/admin/bookings"], ["Payments", "/dashboard/admin/payments"], ["Income", "/dashboard/admin/income"], ["Notifications", "/dashboard/admin/notifications"], ["Profile", "/dashboard/admin/profile"]],
};
export function DashboardShell({ role, title, sub, children }: { role: Role; title: string; sub: string; children: ReactNode }) {
  const { user, logout } = useAuth(); const router = useRouter(); const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return <PrivateRoute roles={[role]}>
    <div className="dashboard-shell mx-auto flex max-w-[92rem] gap-6 px-4 py-8 sm:px-6 lg:py-10">
      <aside className={`${open ? "fixed inset-y-0 left-0 z-[70] w-72 p-4" : "hidden"} lg:sticky lg:top-24 lg:block lg:h-fit lg:w-64 lg:shrink-0`}>
        <div className="card dashboard-sidebar shine h-full overflow-hidden p-5 lg:h-auto">
          <div className="relative mb-6 flex justify-center rounded-[1.7rem] bg-white p-2 shadow-lg ring-1 ring-emerald-900/8"><Logo /></div>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              {user?.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={user.image} alt="" className="h-14 w-14 rounded-[1.2rem] object-cover ring-2 ring-nest-300" />
                : <span className="grad-bg grid h-14 w-14 place-items-center rounded-[1.2rem] text-lg font-black text-nest-200 shadow-xl">{user?.name?.[0] || "T"}</span>}
              <div className="min-w-0"><p className="truncate font-black">{user?.name}</p><span className="chip mt-0.5">{titleCase(user?.role)}</span></div>
            </div>
            <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
          </div>
          <nav className="mt-6 space-y-1" aria-label="Dashboard">
            {MENUS[role].map(([label, href]) => { const active = pathname === href; return (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={`dashboard-nav-link flex items-center gap-3 rounded-[1.15rem] px-4 py-3 text-sm font-black transition duration-300 hover:translate-x-1 ${active ? "grad-bg text-white shadow-[0_18px_36px_-20px_rgba(11,81,50,.9)]" : "hover:bg-nest-50 hover:text-nest-800 dark:hover:bg-white/5 dark:hover:text-nest-200"}`}>
                <LayoutDashboard size={15} className={active ? "text-white" : "text-nest-500"} />{label}</Link>); })}
          </nav>
          <div className="mt-6 border-t border-emerald-900/10 pt-4 dark:border-white/10">
            <Link href="/turfs" className="flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-semibold hover:bg-nest-50 dark:hover:bg-white/5"><Trophy size={15} className="text-nest-500" /> Browse turfs</Link>
            <button onClick={() => { logout(); router.push("/"); }} className="flex w-full items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-400/10"><LogOut size={15} /> Logout</button>
          </div>
          <p className="mt-4 truncate px-4 text-xs text-slate-400">{pathname}</p>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="grad-bg pitch-lines premium-panel relative overflow-hidden rounded-[2.2rem] p-7 text-white sm:p-9">
          <div className="relative flex items-start justify-between gap-4"><div><span className="rounded-full border border-white/18 bg-white/10 px-4 py-1.5 text-xs font-black uppercase tracking-[.2em] text-nest-100 backdrop-blur">{titleCase(role)} workspace</span><h1 className="mt-4 text-4xl font-black tracking-[-.04em] sm:text-5xl">{title}</h1>
            <p className="mt-2 max-w-2xl text-emerald-50/86">{sub}</p></div>
          <button onClick={() => setOpen(true)} className="btn-ghost relative !border-white/25 !bg-white/12 !px-4 !text-white lg:hidden" aria-label="Open dashboard menu"><Menu size={17} /> Menu</button>
        </div></div>
        <div className="mt-8 space-y-10">{children}</div>
      </div>
    </div>
  </PrivateRoute>;
}
export function Section({ id, title, children, action }: { id: string; title: string; children: ReactNode; action?: ReactNode }) {
  return <section id={id} className="reveal scroll-mt-28">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div><span className="chip">TurfNest dashboard</span><h2 className="mt-3 text-3xl font-black tracking-[-.03em]">{title}</h2></div>{action}
    </div>{children}</section>;
}
/** Fetch a list from the first endpoint that answers; exposes reload for mutations. */
export function useList<T>(paths: string[], enabled = true) {
  const [items, setItems] = useState<T[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const key = paths.join("|");
  const reload = useCallback(async () => {
    if (!enabled) { setItems([]); setError(""); setLoading(false); return; }
    setLoading(true); setError("");
    try { setItems(asList<T>(await apiTry(key.split("|")))); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load data."); }
    finally { setLoading(false); }
  }, [key, enabled]);
  useEffect(() => { reload(); }, [reload]);
  return { items, loading, error, reload, setItems };
}
export function ListState({ loading, error, empty, onRetry, children }: { loading: boolean; error: string; empty: string; onRetry: () => void; children: ReactNode }) {
  if (loading) return <div className="space-y-3" aria-busy="true">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-16 rounded-3xl" />)}</div>;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (!children) return <EmptyState title={empty} />;
  return <>{children}</>;
}
export const ICONS = { Bell, CalendarCheck2, CreditCard, Trophy, UserRound, Users, Wallet };
export const CHART_COLORS = ["#2f8f10", "#b7f34a", "#0b5132", "#65d61e", "#f59e0b", "#0ea5e9"];
export function BarPanel({ title, data }: { title: string; data: { name: string; value: number }[] }) {
  return <div className="card chart-card shine overflow-hidden p-6"><div className="relative flex items-center justify-between gap-3"><h3 className="text-lg font-black tracking-tight">{title}</h3><span className="chip">Live data</span></div>
    <div className="relative mt-5 h-72"><ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}><CartesianGrid strokeDasharray="3 3" opacity={0.25} /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} allowDecimals={false} />
        <Tooltip /><Bar dataKey="value" radius={[8, 8, 0, 0]}>{data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}</Bar></BarChart>
    </ResponsiveContainer></div></div>;
}
export function AreaPanel({ title, data }: { title: string; data: { name: string; value: number }[] }) {
  return <div className="card chart-card shine overflow-hidden p-6"><div className="relative flex items-center justify-between gap-3"><h3 className="text-lg font-black tracking-tight">{title}</h3><span className="chip">Live data</span></div>
    <div className="relative mt-5 h-72"><ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}><defs><linearGradient id="nestFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#65d61e" stopOpacity={0.55} /><stop offset="100%" stopColor="#65d61e" stopOpacity={0.05} /></linearGradient></defs>
        <CartesianGrid strokeDasharray="3 3" opacity={0.25} /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} />
        <Tooltip /><Area type="monotone" dataKey="value" stroke="#2f8f10" strokeWidth={3} fill="url(#nestFill)" /></AreaChart>
    </ResponsiveContainer></div></div>;
}
export function PiePanel({ title, data }: { title: string; data: { name: string; value: number }[] }) {
  return <div className="card chart-card shine overflow-hidden p-6"><div className="relative flex items-center justify-between gap-3"><h3 className="text-lg font-black tracking-tight">{title}</h3><span className="chip">Live data</span></div>
    <div className="relative mt-5 h-72"><ResponsiveContainer width="100%" height="100%">
      <PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={92} paddingAngle={3}>
        {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}</Pie><Tooltip /></PieChart>
    </ResponsiveContainer></div>
    <div className="flex flex-wrap justify-center gap-3 text-xs font-semibold">{data.map((d, i) => (
      <span key={d.name} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />{d.name}: {d.value}</span>))}</div></div>;
}
/** Count items by a key extractor, for charts. */
export function countBy<T>(items: T[], key: (item: T) => string) {
  const map = new Map<string, number>();
  items.forEach((i) => { const k = titleCase(key(i) || "Unknown"); map.set(k, (map.get(k) || 0) + 1); });
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}
export function byMonth<T extends { createdAt?: string }>(items: T[], amount?: (i: T) => number) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const map = new Map<string, number>();
  items.forEach((i) => { const d = i.createdAt ? new Date(i.createdAt) : new Date(); if (!Number.isNaN(d.getTime())) { const k = months[d.getMonth()]; map.set(k, (map.get(k) || 0) + (amount ? amount(i) : 1)); } });
  return months.filter((m) => map.has(m)).map((name) => ({ name, value: map.get(name) || 0 }));
}
export function BookingsTable({ bookings, actions }: { bookings: Booking[]; actions?: (b: Booking) => ReactNode }) {
  if (!bookings.length) return <EmptyState title="No bookings yet" sub="When bookings appear, they will show up here with live status." />;
  return <div className="table-wrap"><table className="tbl"><thead><tr><th>Turf</th><th>Player</th><th>Date & slot</th><th>Amount</th><th>Status</th><th>Payment</th>{actions && <th>Actions</th>}</tr></thead>
    <tbody>{bookings.map((b) => <tr key={b.id || b._id}>
      <td className="min-w-44 font-bold"><span className="block break-words leading-snug">{bookingTurfTitle(b)}</span>
        {b.reference && <span className="mt-0.5 block font-mono text-xs font-bold tracking-wider text-nest-600 dark:text-nest-300">{b.reference}</span>}
        {b.turfArea && <span className="block text-xs font-medium text-slate-500">{b.turfArea}</span>}</td>
      <td>{bookingPlayerName(b)}{b.playerEmail && <span className="block text-xs text-slate-500">{b.playerEmail}</span>}</td>
      <td>{fmtDate(b.date || b.bookingDate || b.booking_date)}<span className="block text-xs text-slate-500">{b.slot || `${b.startTime || b.start_time || ""}${b.endTime || b.end_time ? `–${b.endTime || b.end_time}` : ""}`}</span></td>
      <td className="font-bold">{money(b.totalAmount ?? b.amount ?? b.total_amount)}</td>
      <td><StatusBadge status={b.status} /></td>
      <td><StatusBadge status={b.paymentStatus || b.payment_status || "pending"} /></td>
      {actions && <td><div className="flex flex-wrap gap-2">{actions(b)}</div></td>}
    </tr>)}</tbody></table></div>;
}
/** Owner platform-fee status from the server (real verified payment only). */
export function useOwnerFee(enabled = true) {
  const [fee, setFee] = useState<{ amount: number; paid: boolean; status: string } | null>(null);
  useEffect(() => {
    if (!enabled) return;
    apiGet<{ amount: number; paid: boolean; status: string }>("/payments/owner-fee")
      .then((r) => setFee(r.data)).catch(() => setFee({ amount: 100000, paid: false, status: "pending" }));
  }, [enabled]);
  return fee;
}
export function OwnerFeeBanner() {
  const fee = useOwnerFee();
  if (!fee) return null;
  if (fee.paid) return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.8rem] border border-nest-300/60 bg-nest-50 p-6 dark:border-nest-200/20 dark:bg-nest-200/10">
      <p className="flex items-center gap-3 font-bold"><BadgeCheck className="text-nest-600 dark:text-nest-300" />
        Platform fee paid — your turfs can be published after admin approval.</p>
      <span className="chip">Paid · {money(fee.amount)}</span>
    </div>);
  return (
    <div className="grad-bg pitch-lines relative overflow-hidden rounded-[1.8rem] p-6 text-white sm:p-7">
      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-xs font-black uppercase tracking-[.2em] text-nest-200">Platform fee due</p>
          <h3 className="mt-1.5 text-2xl font-black tracking-tight">Pay {money(fee.amount)} to publish your turfs</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-emerald-50/85">
            No turf is published until this one-time fee is paid — new turfs stay pending
            and existing turfs stay hidden from players. Pay by card on TurfNest; our
            server verifies it with Stripe.
          </p>
        </div>
        <Link href="/payment/owner-fee" className="btn-primary shrink-0 !bg-white !py-4 text-base !text-nest-900">
          <Wallet size={18} /> Pay fee {money(fee.amount)}
        </Link>
      </div>
    </div>);
}

export function PaymentsTable({ payments, role }: { payments: Payment[]; role?: Role }) {
  if (!payments.length) return <EmptyState title="No payments yet" sub="Verified Stripe sandbox payments will appear here." />;
  const paidAll = payments.filter((p) => (p.status || "").toLowerCase() === "paid");
  const paid = paidAll.filter((p) => p.purpose !== "owner_fee");
  const feePaid = paidAll.filter((p) => p.purpose === "owner_fee");
  const total = paid.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const average = paid.length ? Math.round(total / paid.length) : 0;
  const commission = Math.round(total * 0.10);
  const ownerNet = total - commission;
  const stats: [string, string, typeof Wallet][] = role === "player" ? [
    ["Total collected", money(total), CircleDollarSign],
    ["Transactions", String(payments.length), ReceiptText],
    ["Verified paid", `${paid.length} / ${payments.length}`, BadgeCheck],
    ["Average payment", money(average), Wallet],
  ] : [
    ["Total collected", money(total), CircleDollarSign],
    ["Admin commission (10%)", money(commission), ReceiptText],
    ["Owner net (90%)", money(ownerNet), BadgeCheck],
    [role === "admin" ? "Owner fees collected" : "Platform fee to admin",
     role === "admin" ? money(feePaid.reduce((s, p) => s + Number(p.amount || 0), 0))
       : feePaid.length ? `Paid · ${money(100000)}` : money(100000), Wallet],
  ];
  return <div className="space-y-6">
    <div className="grad-bg pitch-lines premium-panel relative overflow-hidden p-7 text-white sm:p-9">
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div><span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-black uppercase tracking-[.18em] text-nest-100 backdrop-blur"><ShieldCheck size={14} /> Stripe verified · server-side</span>
          <h3 className="mt-4 text-3xl font-black tracking-[-.03em] sm:text-4xl">Payment <span className="grad-text">ledger</span></h3>
          <p className="mt-1.5 max-w-xl text-sm text-emerald-50/85">Every amount was confirmed by our server directly with Stripe. Admin commission is 10% of each paid booking; the owner nets 90%. Each owner pays a one-time ৳100,000 platform fee to the admin — no turf is published until it is paid.</p></div>
        <div className="rounded-[1.6rem] border border-white/18 bg-white/10 px-6 py-4 text-right backdrop-blur-xl">
          <p className="text-[11px] font-black uppercase tracking-[.2em] text-nest-200">Collected</p>
          <p className="mt-1 text-3xl font-black tracking-tight">{money(total)}</p></div>
      </div>
      <div className="relative mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value, Icon]) => <div key={label} className="rounded-[1.4rem] border border-white/14 bg-white/[.08] p-5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/[.13]">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-nest-300 to-nest-600 text-nest-950 shadow-lg"><Icon size={19} /></span>
          <p className="mt-3.5 text-2xl font-black tracking-tight">{value}</p>
          <p className="text-xs font-bold uppercase tracking-[.14em] text-emerald-50/70">{label}</p></div>)}
      </div>
    </div>
    <div className="table-wrap"><table className="tbl"><thead><tr><th>Transaction</th><th>Payer</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
    <tbody>{payments.map((p) => { const name = p.payerName || p.playerName || personName(p.user); return <tr key={p.id || p._id}>
      <td><span className="flex items-center gap-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-nest-100 text-nest-700 dark:bg-nest-200/12 dark:text-nest-300"><CreditCard size={16} /></span>
        <span className="block max-w-44 truncate font-mono text-xs">{p.transactionId || p.stripeSessionId || p.id || p._id}</span></span>
        {(p.turfName || p.bookingReference || p.reference) && <span className="mt-1 block pl-[2.9rem] text-xs text-slate-500">{p.turfName}{p.turfName && (p.bookingReference || p.reference) ? " · " : ""}{(p.bookingReference || p.reference) && <span className="font-mono font-bold tracking-wider text-nest-600 dark:text-nest-300">{p.bookingReference || p.reference}</span>}</span>}</td>
      <td><span className="flex items-center gap-3"><span className="grad-bg grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-black text-nest-200 shadow-md">{name?.[0]?.toUpperCase() || "T"}</span>
        <span><span className="block font-bold">{name}</span>
        {(p.payerEmail || p.playerEmail) && <span className="block text-xs text-slate-500">{p.payerEmail || p.playerEmail}</span>}</span></span></td>
      <td><span className="text-base font-black tracking-tight">{money(p.amount)}</span> <span className="text-xs font-bold text-slate-400">{(p.currency || "BDT").toUpperCase()}</span>
        {(p.status || "").toLowerCase() === "paid" && (p.purpose === "owner_fee"
          ? <span className="block text-xs text-slate-500">Owner platform fee · 100% to admin</span>
          : <span className="block text-xs text-slate-500">Admin 10%: {money(p.commission ?? Math.round(Number(p.amount || 0) * 0.10))} · Owner 90%: {money(p.ownerNet ?? Number(p.amount || 0) - Math.round(Number(p.amount || 0) * 0.10))}</span>)}</td>
      <td><StatusBadge status={p.status} /></td><td className="font-semibold">{fmtDate(p.createdAt)}</td></tr>; })}</tbody></table></div>
  </div>;
}

/** Admin/owner income: 10% commission per paid booking + owner platform fee. */
export function IncomeView({ payments, role, ownerCount = 1 }: { payments: Payment[]; role: "admin" | "owner"; ownerCount?: number }) {
  const paidAll = payments.filter((p) => (p.status || "").toLowerCase() === "paid");
  const paid = paidAll.filter((p) => p.purpose !== "owner_fee");
  const feePayments = paidAll.filter((p) => p.purpose === "owner_fee");
  const feesCollected = feePayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const paidOwners = new Set(feePayments.map((p) => p.ownerName || p.payerEmail || p.id)).size;
  const total = paid.reduce((s, p) => s + Number(p.amount || 0), 0);
  const commission = Math.round(total * 0.10);
  const net = total - commission;
  const feesDue = Math.max(0, ownerCount - paidOwners) * 100000;
  const cards: [string, string, string][] = role === "admin" ? [
    ["Total admin income", money(commission + feesCollected), "10% booking commission + owner platform fees"],
    ["Owner fees due", money(feesDue), `${Math.max(0, ownerCount - paidOwners)} of ${ownerCount} owners still to pay ৳100,000`],
    ["Owner fees collected", money(feesCollected), `${paidOwners} owner(s) paid · real verified payments`],
    ["Paid bookings", String(paid.length), `Gross collected ${money(total)}`],
  ] : [
    ["Net earnings (90%)", money(net), `Gross ${money(total)} from paid bookings`],
    ["Admin commission deducted (10%)", money(commission), "Per paid booking"],
    [feePayments.length ? "Platform fee paid to admin" : "Platform fee due to admin",
     money(100000), feePayments.length ? "Paid · turfs can be published" : "Pending · no turf published until paid"],
    ["Paid bookings", String(paid.length), "Verified by server with Stripe"],
  ];
  return <div className="space-y-6">
    {role === "owner" && <OwnerFeeBanner />}
    {role === "admin" && <p className="rounded-[1.4rem] border border-nest-300/50 bg-nest-50 p-5 text-sm font-semibold dark:border-nest-200/20 dark:bg-nest-200/10">
      Publish gate: an owner&apos;s turfs stay hidden/pending until their ৳100,000 platform fee is paid
      (no grandfathering). Fees collected and due above come from real verified payments.</p>}
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value, hint]) => (
        <div key={label} className="card shine overflow-hidden p-6">
          <p className="relative text-xs font-black uppercase tracking-[.14em] text-slate-400">{label}</p>
          <p className="relative mt-2 break-words text-3xl font-black tracking-tight">{value}</p>
          <p className="relative mt-1 text-sm text-slate-500 dark:text-emerald-100/65">{hint}</p>
        </div>))}
    </div>
    <div className="grid gap-6 xl:grid-cols-2">
      <AreaPanel title={role === "admin" ? "Commission by month (৳)" : "Net earnings by month (৳)"}
        data={byMonth(paid, (p) => role === "admin" ? Math.round(Number(p.amount || 0) * 0.10) : Number(p.amount || 0) - Math.round(Number(p.amount || 0) * 0.10))} />
      <PiePanel title="Money split" data={[{ name: "Admin 10%", value: commission }, { name: "Owner 90%", value: net }]} />
    </div>
    <div className="table-wrap"><table className="tbl">
      <thead><tr><th>Turf / reference</th><th>Payer</th><th>Owner</th><th>Booking amount</th><th>Admin 10%</th><th>Owner 90%</th><th>Date</th></tr></thead>
      <tbody>{paid.map((p) => (
        <tr key={p.id || p._id}>
          <td className="min-w-44 font-bold"><span className="block break-words leading-snug">{p.turfName || "Turf"}</span>
            {(p.bookingReference || p.reference) && <span className="font-mono text-xs font-bold tracking-wider text-nest-600 dark:text-nest-300">{p.bookingReference || p.reference}</span>}</td>
          <td>{p.payerName || p.playerName || "—"}</td>
          <td>{p.ownerName || "—"}</td>
          <td className="font-bold">{money(p.amount)}</td>
          <td className="font-bold text-nest-700 dark:text-nest-200">{money(p.commission ?? Math.round(Number(p.amount || 0) * 0.10))}</td>
          <td className="font-bold">{money(p.ownerNet ?? Number(p.amount || 0) - Math.round(Number(p.amount || 0) * 0.10))}</td>
          <td>{fmtDate(p.createdAt)}</td>
        </tr>))}</tbody></table></div>
    {paid.length === 0 && <EmptyState title="No paid bookings yet" sub="Commission and net earnings appear here from real paid bookings only." />}
  </div>;
}

export function NotificationsList({ items, reload }: { items: NotificationItem[]; reload: () => void }) {
  if (!items.length) return <EmptyState title="All caught up" sub="Booking updates and platform notices will land here." />;
  const markRead = async (n: NotificationItem) => {
    try { await apiPatch(`/notifications/${n.id || n._id}/read`, {}); reload(); }
    catch { try { await apiPatch(`/notifications/${n.id || n._id}`, { isRead: true }); reload(); } catch { toast.error("Could not mark as read."); } }
  };
  return <div className="space-y-3">{items.map((n) => { const unread = !(n.isRead ?? n.is_read); return (
    <div key={n.id || n._id} className={`card shine flex items-start gap-4 overflow-hidden p-6 ${unread ? "ring-2 ring-nest-400/60" : "opacity-85"}`}>
      <span className="grad-bg relative grid h-12 w-12 shrink-0 place-items-center rounded-[1.1rem] text-nest-200 shadow-xl"><Bell size={19} /></span>
      <div className="min-w-0 flex-1"><p className="font-bold">{n.title || titleCase(n.type || "Notification")}</p>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-emerald-100/70">{n.message}</p>
        <p className="mt-1 text-xs text-slate-400">{fmtDate(n.createdAt)}</p></div>
      {unread && <button onClick={() => markRead(n)} className="btn-ghost shrink-0 !px-4 !py-2 text-xs">Mark read</button>}
    </div>); })}</div>;
}
export function ProfileForm() {
  const { user, setUser } = useAuth(); const [busy, setBusy] = useState(false);
  if (!user) return null;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const fd = new FormData(e.currentTarget); setBusy(true);
    const payload = { name: String(fd.get("name")), phone: String(fd.get("phone") || ""), image: String(fd.get("image") || "") };
    try {
      let data: unknown;
      try { data = (await apiPatch("/auth/me", payload)).data; }
      catch { data = (await apiPut("/auth/me", payload)).data; }
      const updated = ((data as { user?: object })?.user || data || {}) as object;
      setUser({ ...user, ...updated, ...payload });
      toast.success("Profile updated.");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not update profile."); }
    finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="card shine grid gap-5 overflow-hidden p-7 sm:grid-cols-2 sm:p-9">
    <div><label className="label" htmlFor="p-name">Full name</label><input id="p-name" name="name" required defaultValue={user.name} className="input" /></div>
    <div><label className="label" htmlFor="p-email">Email</label><input id="p-email" value={user.email} disabled className="input opacity-60" /></div>
    <div><label className="label" htmlFor="p-phone">Phone</label><input id="p-phone" name="phone" defaultValue={user.phone || ""} className="input" placeholder="01XXXXXXXXX" /></div>
    <div><label className="label" htmlFor="p-image">Profile image URL</label><input id="p-image" name="image" defaultValue={user.image || ""} className="input" placeholder="https://…" /></div>
    <div className="sm:col-span-2"><button disabled={busy} className="btn-primary">{busy ? "Saving…" : "Save profile"}</button>
      <span className="ml-3 text-sm text-slate-500">Role: <b className="capitalize">{user.role}</b></span></div>
  </form>;
}
/** Upload an image through the API (server forwards to ImgBB; key stays server-side). */
export async function uploadImage(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Only JPG, PNG or WebP images are allowed.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller.");
  const fd = new FormData(); fd.append("image", file);
  const r = await apiPost<Record<string, unknown>>("/upload", fd);
  const d = r.data as Record<string, unknown>;
  const url = String(d.url || d.imageUrl || d.displayUrl || (d.data as Record<string, unknown>)?.url || "");
  if (!url) throw new Error("Upload succeeded but no image URL was returned.");
  return url;
}
export async function mutate(label: string, fn: () => Promise<unknown>, reload: () => void) {
  try { await fn(); toast.success(label); reload(); }
  catch (e) { toast.error(e instanceof Error ? e.message : "Action failed."); }
}
