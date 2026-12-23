"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarCheck2, CreditCard, Star, Trophy, Wallet } from "lucide-react";
import { apiPatch, apiPost } from "@/lib/api";
import { money, type Booking, type NotificationItem, type Payment } from "@/lib/types";
import { AreaPanel, BookingsTable, DashboardShell, ListState, NotificationsList, PaymentsTable, ProfileForm, Section, byMonth, countBy, mutate, useList, BarPanel } from "@/components/dashboard";
import { Modal, StatCard } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";

export function PlayerDashboard({ view = "overview" }: { view?: string }) {
  const { user } = useAuth(); const isPlayer = user?.role === "player";
  const bookings = useList<Booking>(["/bookings/mine"], isPlayer);
  const payments = useList<Payment>(["/payments/mine"], isPlayer);
  const notifications = useList<NotificationItem>(["/notifications"], isPlayer);
  const [reviewFor, setReviewFor] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const spent = payments.items.filter((p) => (p.status || "").toLowerCase() === "paid").reduce((s, p) => s + Number(p.amount || 0), 0);
  const upcoming = bookings.items.filter((b) => ["pending", "approved", "confirmed", "paid"].includes((b.status || "").toLowerCase())).length;

  const cancel = (b: Booking) => mutate("Booking cancelled. The slot is free again.", async () => {
    // Server enforces the 24-hour cancellation cutoff; its message is shown as-is.
    await apiPatch(`/bookings/${b.id || b._id}/status`, { status: "cancelled" });
  }, bookings.reload);
  const submitReview = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (!reviewFor) return;
    const comment = String(new FormData(e.currentTarget).get("comment") || "");
    const turfId = typeof reviewFor.turf === "object" ? reviewFor.turf?.id || reviewFor.turf?._id : reviewFor.turfId || reviewFor.turf;
    try {
      try { await apiPost("/reviews", { turfId, bookingId: reviewFor.id || reviewFor._id, rating, comment }); }
      catch { await apiPost(`/turfs/${turfId}/reviews`, { rating, comment }); }
      toast.success("Review published."); setReviewFor(null);
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not publish review."); }
  };

  return <DashboardShell role="player" title={view === "overview" ? "Player dashboard" : view.charAt(0).toUpperCase() + view.slice(1)} sub="Open each task from the sidebar — every page has one job.">
    {view === "overview" && <Section id="overview" title="Overview" action={<Link href="/turfs" className="btn-primary !py-2.5 text-sm"><Trophy size={15} /> Book a turf</Link>}>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<CalendarCheck2 size={22} />} label="Total bookings" value={bookings.items.length} />
        <StatCard icon={<Trophy size={22} />} label="Upcoming matches" value={upcoming} />
        <StatCard icon={<Wallet size={22} />} label="Total spent (verified)" value={money(spent)} />
        <StatCard icon={<CreditCard size={22} />} label="Payments" value={payments.items.length} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <AreaPanel title="Bookings by month" data={byMonth(bookings.items)} />
        <BarPanel title="Bookings by status" data={countBy(bookings.items, (b) => b.status || "pending")} />
      </div>
    </Section>}
    {view === "bookings" && <Section id="bookings" title="My bookings">
      <ListState loading={bookings.loading} error={bookings.error} empty="No bookings yet" onRetry={bookings.reload}>
        {bookings.items.length > 0 && <BookingsTable bookings={bookings.items} actions={(b) => <>
          {(b.paymentStatus || b.payment_status || "").toLowerCase() !== "paid" && !["cancelled", "rejected"].includes((b.status || "").toLowerCase()) &&
            <Link href={`/payment/${b.id || b._id}`} className="grad-bg inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold text-white shadow transition hover:-translate-y-0.5"><CreditCard size={13} /> Pay now</Link>}
          {!["cancelled", "completed", "rejected"].includes((b.status || "").toLowerCase()) &&
            <button onClick={() => cancel(b)} className="rounded-full bg-rose-100 px-3.5 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-200 dark:bg-rose-400/15 dark:text-rose-300">Cancel</button>}
          <button onClick={() => setReviewFor(b)} className="rounded-full bg-nest-100 px-3.5 py-1.5 text-xs font-bold text-nest-800 transition hover:bg-nest-200 dark:bg-nest-200/15 dark:text-nest-200">Review</button>
        </>} />}
      </ListState>
    </Section>}
    {view === "payments" && <Section id="payments" title="Payments">
      <ListState loading={payments.loading} error={payments.error} empty="No payments yet" onRetry={payments.reload}>
        {payments.items.length > 0 && <PaymentsTable payments={payments.items} role="player" />}</ListState>
    </Section>}
    {view === "notifications" && <Section id="notifications" title="Notifications">
      <ListState loading={notifications.loading} error={notifications.error} empty="No notifications" onRetry={notifications.reload}>
        {notifications.items.length > 0 && <NotificationsList items={notifications.items} reload={notifications.reload} />}</ListState>
    </Section>}
    {view === "profile" && <Section id="profile" title="Profile"><ProfileForm /></Section>}
    <Modal open={!!reviewFor} onClose={() => setReviewFor(null)} title="Review this turf">
      <form onSubmit={submitReview} className="space-y-4">
        <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
            <Star size={28} className={n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-white/25"} /></button>))}</div>
        <div><label className="label" htmlFor="comment">Your review</label>
          <textarea id="comment" name="comment" required rows={4} className="input" placeholder="Surface, lighting, staff — how was it?" /></div>
        <button className="btn-primary w-full">Publish review</button>
      </form>
    </Modal>
  </DashboardShell>;
}

