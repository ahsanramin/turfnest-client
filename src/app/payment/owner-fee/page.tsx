"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, BadgeCheck, CreditCard, Landmark, Lock, ShieldCheck, Trophy } from "lucide-react";
import { apiGet } from "@/lib/api";
import { money } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/Navbar";
import StripeCardForm, { STRIPE_PUBLISHABLE_KEY } from "@/components/StripeCardForm";

/** Per-turf publish-fee checkout (?turfId=…) — embedded Stripe Elements
 *  (purpose=turf_fee). Each turf has its own ৳100,000 fee; that turf is
 *  not published until its fee is paid, server-verified, and an admin
 *  approves it. No redirect, no webhook. */
export default function OwnerFeePaymentPage() {
  return <Suspense fallback={null}><TurfFeePayment /></Suspense>;
}
function TurfFeePayment() {
  const turfId = useSearchParams().get("turfId") || "";
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [fee, setFee] = useState<{ amount: number; paid: boolean; turfName?: string } | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push(`/login?next=${encodeURIComponent(`/payment/owner-fee?turfId=${turfId}`)}`); return; }
    if (user.role !== "owner") { router.push("/dashboard"); return; }
    if (!turfId) { router.push("/dashboard/owner/turfs"); return; }
    apiGet<{ amount: number; paid: boolean; turfName?: string }>(`/payments/turf-fee/${turfId}`)
      .then((r) => setFee(r.data))
      .catch(() => setFee({ amount: 100000, paid: false }));
  }, [authLoading, user, router, turfId]);

  const amount = fee?.amount ?? 100000;
  return (
    <section className="payment-3d premium-section relative overflow-hidden px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
      <div className="orb -top-24 left-[4%] h-96 w-96 bg-nest-300/40" />
      <div className="orb right-[2%] top-64 h-80 w-80 bg-lime-300/30" />
      <div className="relative mx-auto max-w-5xl">
        <Link href="/dashboard/owner/turfs"
          className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 py-2 pl-3 pr-4 text-sm font-bold text-nest-800 shadow-sm backdrop-blur transition hover:bg-white dark:border-white/12 dark:bg-white/5 dark:text-nest-100">
          <ArrowLeft size={16} /> My turfs
        </Link>
        <header className="grad-bg pitch-lines fade-up relative mt-6 overflow-hidden rounded-[2.4rem] px-7 pb-10 pt-8 text-white shadow-[0_45px_100px_-45px_rgba(4,23,15,.85)] ring-1 ring-white/15 sm:px-11">
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="rounded-[1.7rem] bg-white p-2 shadow-2xl ring-1 ring-white/50"><Logo /></div>
            <span className="inline-flex items-center gap-2 rounded-full border border-nest-200/40 bg-nest-200/15 px-4 py-2 text-[11px] font-black uppercase tracking-[.2em] text-nest-100 backdrop-blur">
              <Landmark size={14} /> Turf publish fee
            </span>
          </div>
          <div className="relative mt-9 flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-[.28em] text-nest-200/90">
                {fee?.paid ? "Fee paid" : `Publish ${fee?.turfName || "this turf"}`}
              </p>
              <h1 className="mt-2 text-4xl font-black leading-[1.02] tracking-[-.03em] sm:text-6xl">
                {fee?.paid ? <>Fee <span className="grad-text">paid.</span></>
                  : <>One turf. <span className="grad-text">One fee.</span></>}
              </h1>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-emerald-50/85">
                Each turf has its own {money(amount)} publish fee to the admin.
                Until this turf&apos;s fee is paid, it stays hidden/pending. After payment,
                an admin manually approves it from Turf approvals to publish it.
              </p>
            </div>
            <div className="shrink-0 rounded-[1.8rem] border border-white/20 bg-nest-950/55 px-7 py-5 backdrop-blur-xl">
              <p className="text-[10px] font-black uppercase tracking-[.26em] text-nest-200/80">
                {fee?.paid ? "Amount paid" : "Amount due"}
              </p>
              <p className="mt-1 font-mono text-5xl font-black tabular-nums tracking-tight text-white">
                {money(amount)}<span className="ml-2 align-middle text-sm font-bold tracking-[.2em] text-nest-200">BDT</span>
              </p>
              <p className="mt-2 text-xs font-semibold text-emerald-50/75">
                Sandbox charge ${(amount / 100).toLocaleString()} USD · verified on our server
              </p>
            </div>
          </div>
        </header>

        <div className="mt-7 grid items-start gap-7 lg:grid-cols-[1fr_1.08fr]">
          <article className="fade-up rounded-[2.2rem] bg-white p-7 shadow-[0_40px_90px_-45px_rgba(6,40,26,.65)] ring-1 ring-emerald-900/10 dark:bg-nest-900/70 dark:ring-white/10 sm:p-9">
            <h2 className="flex items-center gap-2.5 text-2xl font-black tracking-tight">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-nest-800 to-nest-500 text-white shadow-lg">
                <Trophy size={20} />
              </span>
              What this unlocks
            </h2>
            <ul className="mt-6 space-y-4 text-[15px] font-semibold leading-relaxed text-slate-600 dark:text-emerald-100/80">
              {[
                "Admin can approve and publish this turf",
                "Players can see, book and pay for your slots",
                "You keep 90% of every paid booking; admin commission is 10%",
                "৳100,000 per turf — every turf pays its own fee",
              ].map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <BadgeCheck size={19} className="mt-0.5 shrink-0 text-nest-600 dark:text-nest-300" /> {line}
                </li>
              ))}
            </ul>
            <p className="mt-7 flex items-start gap-2.5 rounded-2xl bg-nest-50 p-4 text-sm leading-relaxed text-emerald-950/75 dark:bg-white/5 dark:text-emerald-50/80">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-nest-600 dark:text-nest-300" />
              Paid by card right here on TurfNest. Our server verifies the payment
              directly with Stripe before marking your fee paid — no redirect, no webhook.
            </p>
          </article>

          <aside className="fade-up relative overflow-hidden rounded-[2.2rem] border border-white/60 bg-white/75 p-7 shadow-[0_45px_100px_-50px_rgba(6,40,26,.7)] backdrop-blur-2xl dark:border-white/12 dark:bg-white/[.06] sm:p-9">
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <h2 className="flex items-center gap-2.5 text-2xl font-black tracking-tight">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-nest-800 to-nest-500 text-white shadow-lg">
                    <CreditCard size={20} />
                  </span>
                  {fee?.paid ? "Fee receipt" : "Payment Details"}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-nest-100 px-3 py-1.5 text-[11px] font-black uppercase tracking-[.14em] text-nest-800 dark:bg-nest-200/15 dark:text-nest-200">
                  <Lock size={12} /> Stripe secure
                </span>
              </div>
              {fee === null ? (
                <div className="skeleton mt-7 h-72 rounded-[1.6rem]" aria-busy="true" />
              ) : fee.paid ? (
                <div className="mt-7 text-center">
                  <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-nest-300 to-nest-600 text-white shadow-lg">
                    <BadgeCheck size={40} />
                  </span>
                  <p className="mt-5 text-xl font-black">Publish fee already paid for this turf</p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-emerald-100/75">
                    This turf can be published after admin approval.
                  </p>
                  <Link href="/dashboard/owner/turfs" className="btn-primary mt-7 w-full !py-4 text-base">Go to my turfs</Link>
                </div>
              ) : STRIPE_PUBLISHABLE_KEY ? (
                <StripeCardForm purpose="turf_fee" turfId={turfId} amount={amount}
                  payerName={user?.name} payerEmail={user?.email} />
              ) : (
                <div role="alert" className="mt-7 rounded-[1.6rem] border border-red-300/70 bg-red-50 p-6 text-center dark:border-red-400/30 dark:bg-red-500/10">
                  <p className="text-lg font-black text-red-700 dark:text-red-200">Card payment is not configured</p>
                  <p className="mt-2 text-sm text-red-600/90 dark:text-red-100/80">
                    The embedded card form needs NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
