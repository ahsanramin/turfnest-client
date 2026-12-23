"use client";
import { Ban, CalendarCheck2, CheckCircle2, Trophy, Users, Wallet } from "lucide-react";
import { apiPatch } from "@/lib/api";
import { fmtDate, money, titleCase, turfId, turfImage, turfPrice, type Booking, type NotificationItem, type Payment, type Role, type Turf, type User } from "@/lib/types";
import { AreaPanel, BarPanel, BookingsTable, DashboardShell, ListState, NotificationsList, IncomeView, PaymentsTable, PiePanel, ProfileForm, Section, byMonth, countBy, mutate, useList } from "@/components/dashboard";
import { StatCard, StatusBadge } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";

export function AdminDashboard({ view = "overview" }: { view?: string }) {
  const { user } = useAuth(); const isAdmin = user?.role === "admin";
  const users = useList<User>(["/admin/users?limit=100"], isAdmin);
  const turfs = useList<Turf>(["/admin/turfs?limit=100"], isAdmin);
  const bookings = useList<Booking>(["/bookings?limit=100"], isAdmin);
  const payments = useList<Payment>(["/payments?limit=100"], isAdmin);
  const notifications = useList<NotificationItem>(["/notifications"], isAdmin);
  const revenue = payments.items.filter((p) => (p.status || "").toLowerCase() === "paid" && p.purpose !== "owner_fee").reduce((s, p) => s + Number(p.amount || 0), 0);
  const feePayments = payments.items.filter((p) => (p.status || "").toLowerCase() === "paid" && p.purpose === "owner_fee");
  const feesCollected = feePayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const ownerTotal = users.items.filter((u) => u.role === "owner").length;
  const feesDue = Math.max(0, ownerTotal - feePayments.length) * 100000;
  const pendingTurfs = turfs.items.filter((t) => (t.status || "pending").toLowerCase() === "pending");

  const setRole = (u: User, role: Role) => mutate(`${u.name} is now ${role}.`, async () => {
    try { await apiPatch(`/admin/users/${u.id || u._id}/role`, { role }); }
    catch { await apiPatch(`/admin/users/${u.id || u._id}`, { role }); }
  }, users.reload);
  const toggleBlock = (u: User) => { const blocked = !(u.isBlocked ?? u.is_blocked);
    mutate(blocked ? `${u.name} blocked.` : `${u.name} unblocked.`, async () => {
      try { await apiPatch(`/admin/users/${u.id || u._id}/block`, { isBlocked: blocked }); }
      catch { await apiPatch(`/admin/users/${u.id || u._id}`, { isBlocked: blocked, is_blocked: blocked }); }
    }, users.reload); };
  const decideTurf = (t: Turf, status: "approved" | "rejected") => mutate(
    status === "approved" ? `"${t.title}" is live.` : `"${t.title}" rejected.`,
    async () => { await apiPatch(`/turfs/${turfId(t)}`, { status }); }, turfs.reload);

  return <DashboardShell role="admin" title={view === "overview" ? "Admin dashboard" : view.charAt(0).toUpperCase() + view.slice(1)} sub="Open each task from the sidebar — every page has one job.">
    {view === "overview" && <Section id="overview" title="Overview">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Users size={22} />} label="Total users" value={users.items.length} />
        <StatCard icon={<Trophy size={22} />} label="Turfs" value={turfs.items.length} hint={`${pendingTurfs.length} pending`} />
        <StatCard icon={<CalendarCheck2 size={22} />} label="All bookings" value={bookings.items.length} />
        <StatCard icon={<Wallet size={22} />} label="Verified revenue" value={money(revenue)} />
        <StatCard icon={<Wallet size={22} />} label="Admin commission (10%)" value={money(Math.round(revenue * 0.10))} hint="From real paid bookings" />
        <StatCard icon={<Wallet size={22} />} label="Owner fees due" value={money(feesDue)} hint={`${Math.max(0, ownerTotal - feePayments.length)} of ${ownerTotal} owners still to pay`} />
        <StatCard icon={<Wallet size={22} />} label="Owner fees collected" value={money(feesCollected)} hint={`${feePayments.length} owner(s) paid ৳100,000`} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <PiePanel title="Users by role" data={countBy(users.items, (u) => u.role)} />
        <BarPanel title="Bookings by status" data={countBy(bookings.items, (b) => b.status || "pending")} />
        <AreaPanel title="Revenue by month (৳)" data={byMonth(payments.items, (p) => Number(p.amount || 0))} />
      </div>
    </Section>}
    {view === "users" && <Section id="users" title="Users & roles">
      <ListState loading={users.loading} error={users.error} empty="No users found" onRetry={users.reload}>
        {users.items.length > 0 && <div className="table-wrap"><table className="tbl">
          <thead><tr><th>User</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
          <tbody>{users.items.map((u) => { const blocked = !!(u.isBlocked ?? u.is_blocked); return (
            <tr key={u.id || u._id}>
              <td><span className="flex items-center gap-3">
                {u.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={u.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                  : <span className="grad-bg grid h-10 w-10 place-items-center rounded-full font-black text-nest-200">{u.name?.[0] || "U"}</span>}
                <span><b className="block">{u.name}</b><span className="text-xs text-slate-500">{u.email}</span></span></span></td>
              <td><select value={u.role} onChange={(e) => setRole(u, e.target.value as Role)} aria-label={`Role for ${u.name}`}
                className="rounded-full border border-emerald-900/15 bg-transparent px-3 py-1.5 text-sm font-semibold dark:border-white/15">
                <option value="player">Player</option><option value="owner">Owner</option><option value="admin">Admin</option></select></td>
              <td><StatusBadge status={blocked ? "blocked" : "approved"} /></td>
              <td>{fmtDate(u.createdAt)}</td>
              <td><button onClick={() => toggleBlock(u)} className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${blocked
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"
                : "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300"}`}>
                <Ban size={12} className="mr-1 inline" />{blocked ? "Unblock" : "Block"}</button></td>
            </tr>); })}</tbody></table></div>}
      </ListState>
    </Section>}
    {view === "approvals" && <Section id="approvals" title={`Turf approvals${pendingTurfs.length ? ` (${pendingTurfs.length} waiting)` : ""}`}>
      <ListState loading={turfs.loading} error={turfs.error} empty="No turfs submitted yet" onRetry={turfs.reload}>
        {turfs.items.length > 0 && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{turfs.items.map((t) => (
          <article key={turfId(t)} className="card shine group overflow-hidden">
            <div className="relative h-48 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={turfImage(t)} alt={t.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute left-3 top-3"><StatusBadge status={t.status || "pending"} /></span></div>
            <div className="relative p-6"><h3 className="break-words text-lg font-black leading-snug tracking-tight">{t.title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-emerald-100/70">{titleCase(t.sport)} · {t.area || t.location} · {money(turfPrice(t))}/hour</p>
              <p className="text-xs text-slate-400">Owner: {t.ownerName || (typeof t.owner === "object" ? t.owner?.name || t.owner?.email : t.owner) || "—"}</p>
              <p className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-black ${t.ownerFee?.paid ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300"}`}>
                {t.ownerFee?.paid ? "Platform fee paid · can publish" : "Platform fee unpaid · cannot publish"}</p>
              {(t.status || "pending").toLowerCase() === "pending" && <div className="mt-4 flex gap-2">
                <button disabled={!t.ownerFee?.paid} title={t.ownerFee?.paid ? "Approve and publish" : "Owner must pay the ৳100,000 platform fee first"}
                  onClick={() => decideTurf(t, "approved")}
                  className="flex-1 rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-emerald-400/15 dark:text-emerald-300"><CheckCircle2 size={14} className="mr-1 inline" />{t.ownerFee?.paid ? "Approve" : "Fee unpaid"}</button>
                <button onClick={() => decideTurf(t, "rejected")} className="flex-1 rounded-full bg-rose-100 px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-200 dark:bg-rose-400/15 dark:text-rose-300">Reject</button>
              </div>}
            </div>
          </article>))}</div>}
      </ListState>
    </Section>}
    {view === "bookings" && <Section id="bookings" title="All bookings">
      <ListState loading={bookings.loading} error={bookings.error} empty="No bookings yet" onRetry={bookings.reload}>
        {bookings.items.length > 0 && <BookingsTable bookings={bookings.items} />}</ListState>
    </Section>}
    {view === "payments" && <Section id="payments" title="All payments">
      <ListState loading={payments.loading} error={payments.error} empty="No payments yet" onRetry={payments.reload}>
        {payments.items.length > 0 && <PaymentsTable payments={payments.items} role="admin" />}</ListState>
    </Section>}
    {view === "income" && <Section id="income" title="Admin income">
      <ListState loading={payments.loading} error={payments.error} empty="No payments yet" onRetry={payments.reload}>
        <IncomeView payments={payments.items} role="admin" ownerCount={users.items.filter((u) => u.role === "owner").length} /></ListState>
    </Section>}
    {view === "notifications" && <Section id="notifications" title="Notifications">
      <ListState loading={notifications.loading} error={notifications.error} empty="No notifications" onRetry={notifications.reload}>
        {notifications.items.length > 0 && <NotificationsList items={notifications.items} reload={notifications.reload} />}</ListState>
    </Section>}
    {view === "profile" && <Section id="profile" title="Profile"><ProfileForm /></Section>}
  </DashboardShell>;
}

