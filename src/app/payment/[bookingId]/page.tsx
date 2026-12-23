"use client";
import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, BadgeCheck, CalendarDays, Check, Clock3, CreditCard, Landmark,
  Loader2, Lock, MapPin, ReceiptText, ShieldCheck, Sparkles, Timer,
  Trophy, UserRound, Wallet,
} from "lucide-react";
import { apiGet } from "@/lib/api";
import { bookingPlayerName, bookingTurfTitle, fmtDate, money, turfImage, type Booking } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/Navbar";
import { ErrorState, StatusBadge } from "@/components/ui";
import StripeCardForm, { STRIPE_PUBLISHABLE_KEY } from "@/components/StripeCardForm";

/** TurfNest Matchday Checkout — our own premium payment experience.
 *  A stadium scoreboard header, a match-ticket booking stub and a glass
 *  payment panel. The card form is Stripe Elements (card data lives in
 *  Stripe's iframe, never on TurfNest); the server creates the
 *  PaymentIntent from the stored booking amount and re-verifies it with
 *  Stripe before marking Paid — no webhook, no redirect. There is no
 *  hosted-checkout fallback: if the publishable key is unset the page
 *  shows a configuration error instead of sending the player away. */
export default function PaymentPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = use(params);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currency, setCurrency] = useState<"BDT" | "USD">("BDT");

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


  if (loading || authLoading) return (
    <section className="payment-3d premium-section mx-auto max-w-6xl px-4 py-14 sm:px-6" aria-busy="true">
      <div className="skeleton h-56 rounded-[2.4rem]" />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="skeleton h-96 rounded-[2.4rem]" /><div className="skeleton h-96 rounded-[2.4rem]" />
      </div>
    </section>);
  if (error || !booking) return (
    <section className="payment-3d premium-section mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <ErrorState message={error || "Booking not found."} onRetry={load} />
    </section>);

  const paid = (booking.paymentStatus || booking.payment_status || "").toLowerCase() === "paid";
  const amount = Number(booking.totalAmount ?? booking.amount ?? booking.total_amount ?? 0);
  const commission = Math.round(amount * 0.10);
  const ownerNet = amount - commission;
  const turf = typeof booking.turf === "object" && booking.turf ? booking.turf : null;
  const slot = `${booking.startTime || booking.start_time || ""}–${booking.endTime || booking.end_time || ""}`;
  const steps = [
    { label: "Slot booked", done: true },
    { label: paid ? "Paid & verified" : "Pay securely", done: paid, current: !paid },
    { label: "Owner approves", done: false },
  ];
  const ticketRows: [typeof CalendarDays, string, string][] = [
    [MapPin, "Ground", `${bookingTurfTitle(booking)}${booking.turfArea ? ` · ${booking.turfArea}` : ""}`],
    [CalendarDays, "Match date", fmtDate(booking.date || booking.bookingDate || booking.booking_date)],
    [Clock3, "Kick-off slot", `${slot}${booking.durationHours ? ` · ${booking.durationHours} hour${booking.durationHours > 1 ? "s" : ""}` : ""}`],
    [UserRound, "Player", `${bookingPlayerName(booking)}${booking.playerEmail ? ` · ${booking.playerEmail}` : ""}`],
  ];

  return (
    <section className="payment-3d premium-section relative overflow-hidden px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
      {/* Floodlight glows */}
      <div className="orb -top-24 left-[4%] h-96 w-96 bg-nest-300/40" />
      <div className="orb right-[2%] top-64 h-80 w-80 bg-lime-300/30" />
      <div className="orb bottom-0 left-[38%] h-72 w-72 bg-nest-400/25" />

      <div className="relative mx-auto max-w-6xl">
        <Link href="/dashboard/player/bookings"
          className="group inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 py-2 pl-3 pr-4 text-sm font-bold text-nest-800 shadow-sm backdrop-blur transition hover:-translate-x-0.5 hover:bg-white dark:border-white/12 dark:bg-white/5 dark:text-nest-100 dark:hover:bg-white/10">
          <ArrowLeft size={16} className="transition group-hover:-translate-x-0.5" /> My bookings
        </Link>

        {/* ── Scoreboard header ─────────────────────────────── */}
        <header className="grad-bg pitch-lines fade-up relative mt-6 overflow-hidden rounded-[2.4rem] px-7 pb-10 pt-8 text-white shadow-[0_45px_100px_-45px_rgba(4,23,15,.85)] ring-1 ring-white/15 sm:px-11">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-nest-300/25 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-lime-300/20 blur-3xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="rounded-[1.7rem] bg-white p-2 shadow-2xl ring-1 ring-white/50">
              <Logo />
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-nest-200/40 bg-nest-200/15 px-4 py-2 text-[11px] font-black uppercase tracking-[.2em] text-nest-100 backdrop-blur">
              <Sparkles size={14} className="text-nest-200" /> Matchday checkout
            </span>
          </div>

          <div className="relative mt-9 flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-[.28em] text-nest-200/90">
                {paid ? "Payment complete" : "One step from the pitch"}
              </p>
              <h1 className="mt-2 text-4xl font-black leading-[1.02] tracking-[-.03em] sm:text-6xl">
                {paid ? <>You&apos;re <span className="grad-text">paid up.</span></>
                      : <>Secure your <span className="grad-text">slot.</span></>}
              </h1>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-emerald-50/85">
                Pay by card right here on TurfNest — no redirect. Our server verifies every
                payment directly with Stripe before your booking is marked Paid.
              </p>
            </div>

            {/* Scoreboard amount */}
            <div className="relative shrink-0 rounded-[1.8rem] border border-white/20 bg-nest-950/55 px-7 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,.18),0_30px_60px_-30px_rgba(0,0,0,.8)] backdrop-blur-xl">
              <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.26em] text-nest-200/80">
                <Wallet size={13} /> {paid ? "Amount paid" : "Amount due"}
              </p>
              <p className="mt-1 font-mono text-5xl font-black tabular-nums tracking-tight text-white sm:text-6xl">
                {currency === "BDT" ? money(amount) : `$${(amount / 100).toFixed(2)}`}
                <span className="ml-2 align-middle text-sm font-bold tracking-[.2em] text-nest-200">{currency}</span>
              </p>
              {booking.reference && (
                <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-bold tracking-[.18em] text-nest-100 ring-1 ring-white/20">
                  <ReceiptText size={13} /> {booking.reference}
                </p>
              )}
            </div>
          </div>

          {/* Progress rail */}
          <ol className="relative mt-10 flex items-center gap-0" aria-label="Checkout progress">
            {steps.map((s, i) => (
              <li key={s.label} className={`flex items-center ${i < steps.length - 1 ? "flex-1" : ""}`}>
                <span className="flex items-center gap-2.5">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-black ring-2 transition ${
                    s.done ? "bg-gradient-to-br from-nest-300 to-nest-500 text-nest-950 ring-nest-200/60"
                    : s.current ? "animate-pulse bg-white text-nest-800 ring-nest-300"
                    : "bg-white/10 text-emerald-50/60 ring-white/20"}`}>
                    {s.done ? <Check size={16} strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={`hidden text-sm font-bold sm:block ${s.done || s.current ? "text-white" : "text-emerald-50/55"}`}>{s.label}</span>
                </span>
                {i < steps.length - 1 && (
                  <span aria-hidden className={`mx-3 h-1 flex-1 rounded-full ${steps[i + 1].done || s.done ? "bg-gradient-to-r from-nest-400 to-nest-300/70" : "bg-white/15"}`} />
                )}
              </li>
            ))}
          </ol>
        </header>

        {/* ── Ticket + payment panel ────────────────────────── */}
        <div className="mt-7 grid items-start gap-7 lg:grid-cols-[1fr_1.08fr]">
          {/* Match ticket stub */}
          <article className="fade-up overflow-hidden rounded-[2.2rem] bg-white shadow-[0_40px_90px_-45px_rgba(6,40,26,.65)] ring-1 ring-emerald-900/10 dark:bg-nest-900/70 dark:ring-white/10">
            <div className="relative h-52 overflow-hidden sm:h-60">
              {turf ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={turfImage(turf)} alt={bookingTurfTitle(booking)}
                  className="h-full w-full object-cover transition duration-700 hover:scale-105" />
              ) : (
                <div className="grad-bg pitch-lines h-full w-full" />
              )}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-nest-950/85 via-nest-950/25 to-transparent" />
              {booking.sport && (
                <span className="absolute left-5 top-5 rounded-full bg-nest-300 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[.16em] text-nest-950 shadow-lg">
                  {booking.sport}
                </span>
              )}
              <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-nest-950/55 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[.14em] text-nest-100 ring-1 ring-white/25 backdrop-blur">
                <Timer size={13} /> {paid ? "Slot secured" : "Held 15 min"}
              </span>
              <div className="absolute inset-x-6 bottom-5 text-white">
                <p className="text-[10px] font-black uppercase tracking-[.28em] text-nest-200">Your match ticket</p>
                <h2 className="mt-1 break-words text-3xl font-black leading-tight tracking-[-.02em]">{bookingTurfTitle(booking)}</h2>
              </div>
            </div>

            <dl className="space-y-1 px-6 py-5 sm:px-8">
              {ticketRows.map(([Icon, label, value]) => (
                <div key={label} className="group flex items-center gap-4 rounded-2xl px-3 py-3 transition hover:bg-nest-50 dark:hover:bg-white/5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-nest-200 via-nest-300 to-nest-500 text-nest-950 shadow-[0_12px_24px_-12px_rgba(47,143,16,.8)] transition group-hover:-rotate-6 group-hover:scale-105">
                    <Icon size={19} />
                  </span>
                  <span className="min-w-0">
                    <dt className="text-[10px] font-black uppercase tracking-[.2em] text-slate-400 dark:text-emerald-100/45">{label}</dt>
                    <dd className="break-words font-bold leading-snug">{value}</dd>
                  </span>
                </div>
              ))}
            </dl>

            {/* Currency choice + summary (left column) */}
            <div className="px-6 pb-6 sm:px-8">
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-slate-400 dark:text-emerald-100/50">Choose currency</p>
              <div className="mt-3 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Choose currency">
                {([["BDT", money(amount), "Bangladeshi Taka"], ["USD", `$${(amount / 100).toFixed(2)}`, "US Dollar · sandbox"]] as const).map(([code, label, sub]) => (
                  <button key={code} type="button" role="radio" aria-checked={currency === code}
                    onClick={() => setCurrency(code)}
                    className={`rounded-2xl border-2 px-4 py-3.5 text-left transition hover:-translate-y-0.5 ${currency === code
                      ? "border-nest-500 bg-nest-50 shadow-[0_16px_32px_-20px_rgba(47,143,16,.8)] dark:bg-nest-200/12"
                      : "border-emerald-900/10 bg-white dark:border-white/12 dark:bg-white/5"}`}>
                    <span className="flex items-center justify-between gap-2">
                      <b className="font-mono text-lg font-black tabular-nums">{label}</b>
                      <span className={`grid h-5 w-5 place-items-center rounded-full ring-2 ${currency === code ? "bg-nest-500 text-white ring-nest-300" : "bg-transparent text-transparent ring-slate-300 dark:ring-white/25"}`}>
                        <Check size={12} strokeWidth={3.5} />
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold text-slate-500 dark:text-emerald-100/60">{code} · {sub}</span>
                  </button>
                ))}
              </div>
              <dl className="mt-5 space-y-2.5 rounded-[1.6rem] bg-nest-50 p-5 text-sm dark:bg-white/5">
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-semibold text-slate-500 dark:text-emerald-100/65">{bookingTurfTitle(booking)} — {fmtDate(booking.date || booking.bookingDate || booking.booking_date)} {booking.startTime || booking.start_time || ""}</dt>
                  <dd className="shrink-0 font-mono font-black tabular-nums">{currency === "BDT" ? money(amount) : `$${(amount / 100).toFixed(2)}`}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-semibold text-slate-500 dark:text-emerald-100/65">{booking.durationHours || 1} hour(s) turf booking</dt>
                  <dd className="shrink-0 font-semibold text-nest-700 dark:text-nest-300">Slot held 15 min</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-dashed border-emerald-900/15 pt-3 dark:border-white/15">
                  <dt className="font-black">Total due</dt>
                  <dd className="shrink-0 font-mono text-lg font-black tabular-nums">{currency === "BDT" ? `${money(amount)} BDT` : `$${(amount / 100).toFixed(2)} USD`}</dd>
                </div>
                <p className="text-xs leading-relaxed text-slate-400 dark:text-emerald-100/50">
                  Sandbox charge is {`$${(amount / 100).toFixed(2)}`} USD for this {money(amount)} BDT booking; the BDT amount is verified on our server.
                </p>
              </dl>
            </div>

            {/* Perforation */}
            <div aria-hidden className="relative mx-6 sm:mx-8">
              <span className="absolute -left-9 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#eef7e9] ring-1 ring-emerald-900/10 dark:bg-nest-950 dark:ring-white/10 sm:-left-11" />
              <span className="absolute -right-9 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#eef7e9] ring-1 ring-emerald-900/10 dark:bg-nest-950 dark:ring-white/10 sm:-right-11" />
              <div className="border-t-2 border-dashed border-emerald-900/15 dark:border-white/15" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-6 sm:px-8">
              <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold">
                <span className="text-slate-500 dark:text-emerald-100/60">Booking</span>
                <StatusBadge status={booking.status} />
                <span className="ml-1 text-slate-500 dark:text-emerald-100/60">Payment</span>
                <StatusBadge status={booking.paymentStatus || booking.payment_status || "unpaid"} />
              </div>
              {/* Decorative ticket barcode */}
              <div aria-hidden className="flex h-10 items-stretch gap-[3px] opacity-70">
                {[3,1,2,1,4,1,2,3,1,2,1,4,2,1,3,1,2,1].map((w, i) => (
                  <span key={i} className="rounded-sm bg-nest-900 dark:bg-nest-100" style={{ width: w }} />
                ))}
              </div>
            </div>
          </article>

          {/* Glass payment panel */}
          <aside className="fade-up relative overflow-hidden rounded-[2.2rem] border border-white/60 bg-white/75 p-7 shadow-[0_45px_100px_-50px_rgba(6,40,26,.7)] backdrop-blur-2xl dark:border-white/12 dark:bg-white/[.06] sm:p-9">
            <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-nest-300/35 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <h2 className="flex items-center gap-2.5 text-2xl font-black tracking-tight">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-nest-800 to-nest-500 text-white shadow-lg">
                    <CreditCard size={20} />
                  </span>
                  {paid ? "Payment receipt" : "Payment Details"}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-nest-100 px-3 py-1.5 text-[11px] font-black uppercase tracking-[.14em] text-nest-800 dark:bg-nest-200/15 dark:text-nest-200">
                  <Lock size={12} /> Stripe secure
                </span>
              </div>

              {/* 90 / 10 split bar */}
              <div className="mt-7 rounded-[1.6rem] border border-emerald-900/8 bg-gradient-to-br from-nest-50 to-white p-5 dark:border-white/10 dark:from-white/6 dark:to-white/3">
                <p className="text-[10px] font-black uppercase tracking-[.22em] text-slate-400 dark:text-emerald-100/50">
                  Where your {money(amount)} goes
                </p>
                <div aria-hidden className="mt-3.5 flex h-4 overflow-hidden rounded-full bg-emerald-900/8 shadow-inner dark:bg-white/10">
                  <span className="h-full rounded-l-full bg-gradient-to-r from-nest-600 via-nest-500 to-nest-400 transition-all duration-1000" style={{ width: "90%" }} />
                  <span className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-1000" style={{ width: "10%" }} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <p className="rounded-2xl bg-white/80 p-3.5 ring-1 ring-emerald-900/5 dark:bg-white/5 dark:ring-white/8">
                    <span className="flex items-center gap-1.5 font-bold text-slate-500 dark:text-emerald-100/65">
                      <Trophy size={14} className="text-nest-600 dark:text-nest-300" /> Owner · 90%
                    </span>
                    <b className="mt-1 block text-lg font-black">{money(ownerNet)}</b>
                  </p>
                  <p className="rounded-2xl bg-white/80 p-3.5 ring-1 ring-emerald-900/5 dark:bg-white/5 dark:ring-white/8">
                    <span className="flex items-center gap-1.5 font-bold text-slate-500 dark:text-emerald-100/65">
                      <Landmark size={14} className="text-amber-500" /> Admin · 10%
                    </span>
                    <b className="mt-1 block text-lg font-black">{money(commission)}</b>
                  </p>
                </div>
              </div>

              {paid ? (
                <div className="mt-7 text-center">
                  <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-nest-300 to-nest-600 text-white shadow-[0_25px_50px_-20px_rgba(47,143,16,.9)]">
                    <BadgeCheck size={40} />
                  </span>
                  <p className="mt-5 text-xl font-black">Already paid &amp; verified</p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-emerald-100/75">
                    This booking is marked Paid{booking.reference ? <> with reference <b className="font-mono">{booking.reference}</b></> : null}.
                    The turf owner approves your slot next — you&apos;ll get a notification.
                  </p>
                  <Link href="/dashboard/player/bookings" className="btn-primary mt-7 w-full !py-4 text-base">
                    Go to my bookings
                  </Link>
                </div>
              ) : STRIPE_PUBLISHABLE_KEY ? (
                <StripeCardForm bookingId={bookingId} amount={amount}
                  payerName={bookingPlayerName(booking)} payerEmail={booking.playerEmail || user?.email} />
              ) : (
                <div role="alert" className="mt-7 rounded-[1.6rem] border border-red-300/70 bg-red-50 p-6 text-center dark:border-red-400/30 dark:bg-red-500/10">
                  <CreditCard size={30} className="mx-auto text-red-500" />
                  <p className="mt-3 text-lg font-black text-red-700 dark:text-red-200">Card payment is not configured</p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-red-600/90 dark:text-red-100/80">
                    The embedded card form needs NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.
                    Your booking is saved — please contact the admin, then pay from
                    My bookings. You will not be redirected anywhere else.
                  </p>
                  <Link href="/dashboard/player/bookings" className="btn-primary mt-6 w-full !py-4 text-base">
                    Back to my bookings
                  </Link>
                </div>
              )}

              {/* Trust strip */}
              <ul className="mt-8 grid grid-cols-3 gap-2.5 text-center">
                {[
                  [ShieldCheck, "Server-verified"],
                  [Lock, "Card never stored"],
                  [Timer, "15-min slot hold"],
                ].map(([Icon, label]) => {
                  const I = Icon as typeof ShieldCheck;
                  return (
                    <li key={label as string} className="rounded-2xl border border-emerald-900/8 bg-white/60 px-2 py-3.5 dark:border-white/10 dark:bg-white/[.04]">
                      <I size={18} className="mx-auto text-nest-600 dark:text-nest-300" />
                      <span className="mt-1.5 block text-[11px] font-black uppercase tracking-wide text-slate-500 dark:text-emerald-100/65">{label as string}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>

        <p className="relative mx-auto mt-10 flex max-w-2xl items-start justify-center gap-2.5 text-center text-sm leading-relaxed text-emerald-950/65 dark:text-emerald-50/70">
          <Lock size={16} className="mt-0.5 shrink-0 text-nest-600 dark:text-nest-300" />
          Card numbers go straight to Stripe&apos;s secure element — TurfNest never sees or stores them.
          After payment our server checks the amount with Stripe, then the owner approves your slot.
        </p>
      </div>
    </section>
  );
}
