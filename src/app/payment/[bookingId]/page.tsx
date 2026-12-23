"use client";
import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, BadgeCheck, CalendarDays, Clock3, CreditCard, Loader2, Lock, MapPin, ReceiptText, ShieldCheck, UserRound } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api";
import { bookingPlayerName, bookingTurfTitle, fmtDate, money, type Booking } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/Navbar";
import { ErrorState, StatusBadge } from "@/components/ui";
import StripeCardForm, { STRIPE_PUBLISHABLE_KEY } from "@/components/StripeCardForm";

/** TurfNest's own premium payment page with embedded Stripe Elements.
 *  The card form renders here (inside Stripe's iframe — no card data
 *  touches TurfNest); the server creates the PaymentIntent and verifies
 *  it after confirmation — no webhook, no redirect. Hosted Checkout is
 *  only a fallback when NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is missing. */
export default function PaymentPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = use(params);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const r = await apiGet<Booking>(`/bookings/${bookingId}`);
      const b = (r.data as { booking?: Booking }).booking || r.data;
      setBooking(b);
    } catch (e) { setError(e instanceof Error ? e.message : "Booking not found."); }
    finally { setLoading(false); }
  }, [bookingId]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push(`/login?next=${encodeURIComponent(`/payment/${bookingId}`)}`); return; }
    load();
  }, [authLoading, user, bookingId, router, load]);

  const pay = async () => {
    setPaying(true);
    try {
      // Server builds the Stripe session from the booking amount it stored.
      let url = "";
      for (const path of ["/payments/checkout", "/payments/create-checkout-session", "/payments/stripe/checkout"]) {
        try {
          const r = await apiPost<Record<string, unknown>>(path, { bookingId });
          const d = (r.data.session || r.data) as Record<string, unknown>;
          url = String(d.url || d.checkoutUrl || d.sessionUrl || "");
          if (url) break;
        } catch { /* try next */ }
      }
      if (url) { window.location.href = url; return; }
      toast.error("Could not start Stripe checkout. Please try again.");
    } finally { setPaying(false); }
  };

  if (loading || authLoading) return <section className="premium-section mx-auto max-w-5xl px-4 py-16 sm:px-6" aria-busy="true">
    <div className="skeleton h-40 rounded-[2rem]" /><div className="skeleton mt-6 h-72 rounded-[2rem]" /></section>;
  if (error || !booking) return <section className="premium-section mx-auto max-w-3xl px-4 py-16 sm:px-6">
    <ErrorState message={error || "Booking not found."} onRetry={load} /></section>;

  const paid = (booking.paymentStatus || booking.payment_status || "").toLowerCase() === "paid";
  const amount = booking.totalAmount ?? booking.amount ?? booking.total_amount ?? 0;
  const rows: [typeof CalendarDays, string, string][] = [
    [ReceiptText, "Ground", bookingTurfTitle(booking)],
    [MapPin, "Area", booking.turfArea || "—"],
    [CalendarDays, "Date", fmtDate(booking.date || booking.bookingDate || booking.booking_date)],
    [Clock3, "Slot", `${booking.startTime || booking.start_time || ""}–${booking.endTime || booking.end_time || ""}${booking.durationHours ? ` · ${booking.durationHours} hour${booking.durationHours > 1 ? "s" : ""}` : ""}`],
    [UserRound, "Payer", `${bookingPlayerName(booking)}${booking.playerEmail ? ` · ${booking.playerEmail}` : ""}`],
  ];

  return <section className="premium-section relative overflow-hidden px-4 py-12 sm:px-6 sm:py-16">
    <div className="orb left-[6%] top-10 h-72 w-72 bg-nest-300/35" />
    <div className="orb bottom-0 right-[6%] h-72 w-72 bg-nest-400/25" />
    <div className="relative mx-auto max-w-5xl">
      <Link href="/dashboard/player/bookings" className="inline-flex items-center gap-2 font-semibold text-nest-700 dark:text-nest-200"><ArrowLeft size={16} /> My bookings</Link>
      <div className="gradient-frame fade-up mt-6">
        <div className="card shine relative overflow-hidden !rounded-[calc(2.4rem-1px)]">
          <div className="grad-bg pitch-lines relative overflow-hidden px-7 pb-9 pt-8 text-white sm:px-11">
            <div className="relative flex flex-wrap items-center justify-between gap-5">
              <div className="rounded-[1.7rem] bg-white p-2 shadow-2xl ring-1 ring-white/40"><Logo /></div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-black uppercase tracking-[.18em] text-nest-100 backdrop-blur">
                <ShieldCheck size={14} /> TurfNest secure payment</span>
            </div>
            <h1 className="relative mt-7 text-4xl font-black tracking-[-.03em] sm:text-5xl">Complete your <span className="grad-text">payment</span></h1>
            <p className="relative mt-2 max-w-xl text-emerald-50/88">Review your booking and pay by card right here on TurfNest. The card form is Stripe&apos;s secure element, and our server verifies the payment before marking it Paid.</p>
            {booking.reference && <p className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 font-mono text-sm font-bold tracking-wider text-nest-100 ring-1 ring-white/20">
              <ReceiptText size={15} /> {booking.reference}</p>}
          </div>

          <div className="receipt-edge relative grid gap-8 px-7 py-9 sm:px-11 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <h2 className="text-xl font-black tracking-tight">Booking summary</h2>
              <div className="mt-4 space-y-3">
                {rows.map(([Icon, label, value]) => (
                  <div key={label} className="flex items-center gap-4 rounded-[1.4rem] border border-emerald-900/8 bg-gradient-to-br from-nest-50 to-white px-5 py-4 dark:border-white/8 dark:from-white/6 dark:to-white/3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-nest-300 to-nest-600 text-nest-950 shadow-md"><Icon size={19} /></span>
                    <span><span className="block text-[11px] font-black uppercase tracking-[.16em] text-slate-400">{label}</span>
                      <span className="block break-words font-bold leading-snug">{value}</span></span>
                  </div>))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold">
                <span>Booking</span><StatusBadge status={booking.status} />
                <span className="ml-2">Payment</span><StatusBadge status={booking.paymentStatus || booking.payment_status || "unpaid"} />
              </div>
              <p className="mt-5 flex items-start gap-2.5 rounded-2xl bg-nest-50 px-4 py-3 text-sm text-emerald-950/75 dark:bg-nest-200/10 dark:text-emerald-50/85">
                <Lock size={16} className="mt-0.5 shrink-0 text-nest-600 dark:text-nest-300" />
                Your slot is held for 15 minutes while you pay. Card numbers never touch TurfNest servers — they go straight to Stripe, then our server verifies amount and payment directly with Stripe.</p>
            </div>

            <aside className="h-fit rounded-[1.8rem] border border-emerald-900/10 bg-gradient-to-br from-nest-50 to-white p-7 shadow-xl dark:border-white/10 dark:from-white/6 dark:to-white/3">
              <p className="text-[11px] font-black uppercase tracking-[.2em] text-slate-400">Amount due</p>
              <p className="mt-2 text-5xl font-black tracking-tight">{money(amount)} <span className="text-base font-bold text-slate-400">BDT</span></p>
              <div className="mt-5 space-y-2 rounded-2xl bg-white/70 p-4 text-sm dark:bg-white/5">
                <p className="flex justify-between gap-3"><span className="text-slate-500 dark:text-emerald-100/65">Admin commission (10%)</span><b>{money(Math.round(Number(amount) * 0.10))}</b></p>
                <p className="flex justify-between gap-3"><span className="text-slate-500 dark:text-emerald-100/65">Owner receives (90%)</span><b>{money(Number(amount) - Math.round(Number(amount) * 0.10))}</b></p>
              </div>
              <div className="my-6 border-t border-dashed border-emerald-900/15 dark:border-white/15" />
              {paid ? <>
                <p className="flex items-center gap-2 font-black text-nest-700 dark:text-nest-200"><BadgeCheck size={20} /> Already paid</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-emerald-100/75">This booking is verified Paid. The owner approves your slot next.</p>
                <Link href="/dashboard/player/bookings" className="btn-primary mt-6 w-full">Go to my bookings</Link>
              </> : STRIPE_PUBLISHABLE_KEY ? (
                <StripeCardForm bookingId={bookingId} amount={Number(amount)} payerName={bookingPlayerName(booking)} payerEmail={booking.playerEmail || user?.email} />
              ) : <>
                <button onClick={pay} disabled={paying} className="btn-primary w-full !py-4 text-base">
                  {paying ? <Loader2 className="animate-spin" size={19} /> : <CreditCard size={19} />}
                  {paying ? "Opening secure checkout…" : `Pay ${money(amount)} with Stripe`}</button>
                <p className="mt-4 text-center text-xs leading-relaxed text-slate-500 dark:text-emerald-100/60">
                  Embedded card form is not configured yet (missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY),
                  so this opens Stripe&apos;s hosted sandbox checkout as a fallback.<br />
                  Test card 4242 4242 4242 4242, any future date &amp; CVC.</p>
              </>}
            </aside>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
