"use client";
import { useState } from "react";
import { Ban, CalendarCheck2, CheckCircle2, Eye, EyeOff, Trash2, Trophy, Users, Wallet } from "lucide-react";
import { apiDelete, apiPatch } from "@/lib/api";
import { fmtDate, money, titleCase, turfId, turfImage, turfPrice, type Booking, type NotificationItem, type Payment, type Role, type Turf, type User } from "@/lib/types";
import { AreaPanel, BarPanel, BookingsTable, DashboardShell, ListState, NotificationsList, IncomeView, PaymentsTable, isFeePayment, PiePanel, ProfileForm, Section, byMonth, countBy, mutate, useList } from "@/components/dashboard";
import { Modal, StatCard, StatusBadge } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";

export function AdminDashboard({ view = "overview" }: { view?: string }) {
  const { user } = useAuth(); const isAdmin = user?.role === "admin";
  // Fetch only what this page renders (was: all 5 lists on every admin page,
  // so even Profile waited on users+turfs+bookings+payments+notifications).
  const need = (...views: string[]) => isAdmin && views.includes(view);
  const users = useList<User>(["/admin/users?limit=100"], need("overview", "users"));
  const turfs = useList<Turf>(["/admin/turfs?limit=100"], need("overview", "approvals", "income"));
  const bookings = useList<Booking>(["/bookings?limit=100"], need("overview", "bookings"));
  const payments = useList<Payment>(["/payments?limit=100"], need("overview", "payments", "income"));
  // Admin notifications: only the latest 10 (server returns newest first).
  const notifications = useList<NotificationItem>(["/notifications?limit=10"], need("notifications"), { maxItems: 10 });
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);
  const revenue = payments.items.filter((p) => (p.status || "").toLowerCase() === "paid" && !isFeePayment(p)).reduce((s, p) => s + Number(p.amount || 0), 0);
  const feePayments = payments.items.filter((p) => (p.status || "").toLowerCase() === "paid" && isFeePayment(p));
  const feesCollected = feePayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const feesDue = Math.max(0, turfs.items.length - feePayments.length) * 100000;
  const pendingTurfs = turfs.items.filter((t) => (t.status || "pending").toLowerCase() === "pending");
  const publishedTurfs = turfs.items.filter((t) => (t.status || "").toLowerCase() === "approved");
  const unpublishedTurfs = turfs.items.filter((t) => (t.status || "").toLowerCase() === "unpublished");
  const rejectedTurfs = turfs.items.filter((t) => (t.status || "").toLowerCase() === "rejected");

  const setRole = (u: User, role: Role) => mutate(`${u.name} is now ${role}.`, async () => {
    try { await apiPatch(`/admin/users/${u.id || u._id}/role`, { role }); }
    catch { await apiPatch(`/admin/users/${u.id || u._id}`, { role }); }
  }, users.reload);
  const toggleBlock = (u: User) => { const blocked = !(u.isBlocked ?? u.is_blocked);
    mutate(blocked ? `${u.name} blocked.` : `${u.name} unblocked.`, async () => {
      try { await apiPatch(`/admin/users/${u.id || u._id}/block`, { isBlocked: blocked }); }
      catch { await apiPatch(`/admin/users/${u.id || u._id}`, { isBlocked: blocked, is_blocked: blocked }); }
    }, users.reload); };
  const deleteUser = () => { if (!deleteTarget) return; const u = deleteTarget; setDeleting(true);
    mutate(`${u.name} deleted.`, async () => { try { await apiDelete(`/admin/users/${u.id || u._id}`); } finally { setDeleting(false); } },
      () => { setDeleteTarget(null); users.reload(); turfs.reload(); bookings.reload(); }); };
  const decideTurf = (t: Turf, status: "approved" | "rejected") => mutate(
    status === "approved" ? `"${t.title}" is live.` : `"${t.title}" rejected.`,
    async () => { await apiPatch(`/turfs/${turfId(t)}`, { status }); }, turfs.reload);
  // Admin can unpublish any live turf at any moment, and republish it later.
  const togglePublish = (t: Turf, published: boolean) => {
    if (!window.confirm(published
      ? `Publish "${t.title}" again? Players will see and book it.`
      : `Unpublish "${t.title}"? It will be hidden from players immediately.`)) return;
    mutate(published ? `"${t.title}" published again.` : `"${t.title}" unpublished.`,
      async () => { await apiPatch(`/admin/turfs/${turfId(t)}/publish`, { published }); }, turfs.reload);
  };
  const turfCard = (t: Turf) => { const s = (t.status || "pending").toLowerCase(); return (
    <article key={turfId(t)} className="card group overflow-hidden">
      <div className="relative h-48 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={turfImage(t)} alt={t.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        <span className="absolute left-3 top-3"><StatusBadge status={s === "approved" ? "published" : s} /></span></div>
      <div className="relative p-6"><h3 className="break-words text-lg font-black leading-snug tracking-tight">{t.title}</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-emerald-100/70">{titleCase(t.sport)} · {t.area || t.location} · {money(turfPrice(t))}/hour</p>
        <p className="text-xs text-slate-400">Owner: {t.ownerName || (typeof t.owner === "object" ? t.owner?.name || t.owner?.email : t.owner) || "—"}</p>
        <p className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-black ${(t.turfFee ?? t.ownerFee)?.paid ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300"}`}>
          {(t.turfFee ?? t.ownerFee)?.paid ? "Turf fee paid · can publish" : "Turf fee unpaid · cannot publish"}</p>
        {s === "pending" && <div className="mt-4 flex gap-2">
          <button disabled={!(t.turfFee ?? t.ownerFee)?.paid} title={(t.turfFee ?? t.ownerFee)?.paid ? "Approve and publish" : "Owner must pay this turf's ৳100,000 publish fee first"}
            onClick={() => decideTurf(t, "approved")}
            className="flex-1 rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-emerald-400/15 dark:text-emerald-300"><CheckCircle2 size={14} className="mr-1 inline" />{(t.turfFee ?? t.ownerFee)?.paid ? "Approve & publish" : "Fee unpaid"}</button>
          <button onClick={() => decideTurf(t, "rejected")} className="flex-1 rounded-full bg-rose-100 px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-200 dark:bg-rose-400/15 dark:text-rose-300">Reject</button>
        </div>}
        {s === "approved" && <button onClick={() => togglePublish(t, false)}
          className="mt-4 w-full rounded-full bg-violet-100 px-4 py-2 text-sm font-bold text-violet-800 transition hover:bg-violet-200 dark:bg-violet-400/15 dark:text-violet-300">
          <EyeOff size={14} className="mr-1 inline" />Unpublish</button>}
        {s === "unpublished" && <button disabled={!(t.turfFee ?? t.ownerFee)?.paid} onClick={() => togglePublish(t, true)}
          title={(t.turfFee ?? t.ownerFee)?.paid ? "Publish again" : "Owner must pay this turf's ৳100,000 publish fee first"}
          className="mt-4 w-full rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-emerald-400/15 dark:text-emerald-300">
          <Eye size={14} className="mr-1 inline" />{(t.turfFee ?? t.ownerFee)?.paid ? "Publish again" : "Fee unpaid"}</button>}
        {s === "rejected" && <button disabled={!(t.turfFee ?? t.ownerFee)?.paid} onClick={() => decideTurf(t, "approved")}
          className="mt-4 w-full rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-emerald-400/15 dark:text-emerald-300">
          <CheckCircle2 size={14} className="mr-1 inline" />{(t.turfFee ?? t.ownerFee)?.paid ? "Approve & publish" : "Fee unpaid"}</button>}
      </div>
    </article>); };
  const turfGroup = (label: string, list: Turf[]) => list.length > 0 && (
    <div className="mb-8"><h3 className="mb-4 text-base font-black tracking-tight">{label} ({list.length})</h3>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map(turfCard)}</div></div>);

  return <DashboardShell role="admin" title={view === "overview" ? "Admin dashboard" : view.charAt(0).toUpperCase() + view.slice(1)} sub="Open each task from the sidebar — every page has one job.">
    {view === "overview" && <Section id="overview" title="Overview">
      {(users.loading || turfs.loading || bookings.loading || payments.loading)
        && !users.items.length && !turfs.items.length
        ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <div key={i} className="skeleton h-32 rounded-3xl" />)}
          </div>
        : <>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Users size={22} />} label="Total users" value={users.total || users.items.length} />
        <StatCard icon={<Trophy size={22} />} label="Turfs" value={turfs.total || turfs.items.length} hint={`${pendingTurfs.length} pending`} />
        <StatCard icon={<CalendarCheck2 size={22} />} label="All bookings" value={bookings.total || bookings.items.length} />
        <StatCard icon={<Wallet size={22} />} label="Verified revenue" value={money(revenue)} />
        <StatCard icon={<Wallet size={22} />} label="Admin commission (10%)" value={money(Math.round(revenue * 0.10))} hint="From real paid bookings" />
        <StatCard icon={<Wallet size={22} />} label="Turf fees due" value={money(feesDue)} hint={`${Math.max(0, turfs.items.length - feePayments.length)} of ${turfs.items.length} turfs still to pay ৳100,000 each`} />
        <StatCard icon={<Wallet size={22} />} label="Turf fees collected" value={money(feesCollected)} hint={`${feePayments.length} turf fee(s) paid · ৳100,000 per turf`} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <PiePanel title="Users by role" data={countBy(users.items, (u) => u.role)} />
        <BarPanel title="Bookings by status" data={countBy(bookings.items, (b) => b.status || "pending")} />
        <AreaPanel title="Booking revenue by month (৳)" data={byMonth(payments.items.filter((p) => (p.status || "").toLowerCase() === "paid" && !isFeePayment(p)), (p) => Number(p.amount || 0))} />
      </div>
      </>}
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
              <td><span className="flex flex-nowrap items-center gap-2"><button onClick={() => toggleBlock(u)} className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${blocked
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"
                : "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300"}`}>
                <Ban size={12} className="mr-1 inline" />{blocked ? "Unblock" : "Block"}</button>
                <button disabled={(u.id || u._id) === (user?.id || (user as User | null)?._id)} title={(u.id || u._id) === (user?.id || (user as User | null)?._id) ? "You cannot delete yourself" : `Delete ${u.name}`}
                  onClick={() => setDeleteTarget(u)}
                  className="shrink-0 whitespace-nowrap rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40">
                  <Trash2 size={12} className="mr-1 inline" />Delete</button></span></td>
            </tr>); })}</tbody></table></div>}
      </ListState>
    </Section>}
    {view === "approvals" && <Section id="approvals" title={`Turf approvals${pendingTurfs.length ? ` (${pendingTurfs.length} waiting)` : ""}`}>
      <p className="mb-6 text-sm text-slate-600 dark:text-emerald-100/70">Each turf has its own ৳100,000 publish fee — after the owner pays it, approve the pending turf to publish it. Any published turf can be unpublished at any moment — it disappears from players instantly and can be published again later.</p>
      <ListState loading={turfs.loading} error={turfs.error} empty="No turfs submitted yet" onRetry={turfs.reload}>
        {turfs.items.length > 0 && <div>
          {turfGroup("Pending approval", pendingTurfs)}
          {turfGroup("Published", publishedTurfs)}
          {turfGroup("Unpublished", unpublishedTurfs)}
          {turfGroup("Rejected", rejectedTurfs)}
        </div>}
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
        <IncomeView payments={payments.items} role="admin" turfCount={turfs.items.length} /></ListState>
    </Section>}
    {view === "notifications" && <Section id="notifications" title="Notifications">
      <p className="mb-6 text-sm text-slate-600 dark:text-emerald-100/70">Showing the latest 10 notifications.</p>
      <ListState loading={notifications.loading} error={notifications.error} empty="No notifications" onRetry={notifications.reload}>
        {notifications.items.length > 0 && <NotificationsList items={notifications.items.slice(0, 10)} reload={notifications.reload} />}</ListState>
    </Section>}
    {view === "profile" && <Section id="profile" title="Profile"><ProfileForm /></Section>}
    <Modal open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} size="md"
      eyebrow="Admin · Danger zone" title="Delete this user?" icon={<Trash2 size={22} />}
      subtitle={deleteTarget ? `${deleteTarget.name} · ${deleteTarget.email} · ${titleCase(deleteTarget.role)}` : undefined}>
      <div className="space-y-4">
        <div className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 text-sm leading-relaxed text-rose-900 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-100">
          <b>This cannot be undone.</b> The account, their turfs, bookings, reviews and notifications will be permanently removed. Payment records stay in the ledger for accounting.
        </div>
        <div className="flex gap-3">
          <button disabled={deleting} onClick={() => setDeleteTarget(null)}
            className="flex-1 rounded-full border border-emerald-900/15 px-5 py-3 text-sm font-bold transition hover:bg-emerald-50 disabled:opacity-50 dark:border-white/15 dark:hover:bg-white/5">Cancel</button>
          <button disabled={deleting} onClick={deleteUser}
            className="flex-1 rounded-full bg-gradient-to-r from-rose-600 to-red-600 px-5 py-3 text-sm font-black text-white shadow-xl shadow-rose-600/30 transition hover:brightness-110 disabled:opacity-50">
            <Trash2 size={15} className="mr-1.5 inline" />{deleting ? "Deleting…" : "Yes, delete user"}</button>
        </div>
      </div>
    </Modal>
  </DashboardShell>;
}

