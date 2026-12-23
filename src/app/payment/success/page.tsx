"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, BadgeCheck, CalendarCheck2, Loader2, ReceiptText, ShieldCheck, Trophy } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api";
import { dashboardPath, useAuth } from "@/components/AuthProvider";
import { Logo } from "@/components/Navbar";

function SuccessInner() {
  const params = useSearchParams(); const { user } = useAuth();
  const [state, setState] = useState<"checking" | "paid" | "failed">("checking");
  const [message, setMessage] = useState("Verifying your payment with Stripe on our server…");
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    const sessionId = params.get("session_id") || params.get("sessionId") || "";
    if (!sessionId) { setState("failed"); setMessage("No Stripe session_id was provided, so there is nothing to verify."); return; }
    // Never trust the redirect alone: the server retrieves the Stripe session
    // and checks payment status, amount, currency and booking metadata.
    (async () => {
      try { const r = await apiGet(`/payments/verify?session_id=${encodeURIComponent(sessionId)}`); setState("paid"); setMessage(r.message || "Payment verified. Your booking is confirmed!"); }
      catch {
        try { const r = await apiPost("/payments/verify", { sessionId, session_id: sessionId }); setState("paid"); setMessage(r.message || "Payment verified. Your booking is confirmed!"); }
        catch (e) { setState("failed"); setMessage(e instanceof Error ? e.message : "Payment could not be verified. If you were charged, contact the admin."); }
      }
    })();
  }, [params]);
  const steps = [
    { icon: ShieldCheck, label: "Server verifies with Stripe", done: state !== "checking" },
    { icon: ReceiptText, label: "Payment marked Paid", done: state === "paid" },
    { icon: CalendarCheck2, label: "Owner approves your slot", done: false },
  ];
  return <section className="payment-3d premium-section relative overflow-hidden px-4 py-16 sm:py-24">
    <div className="orb left-1/2 top-6 h-80 w-80 -translate-x-1/2 bg-nest-300/35" />
    <div className="orb bottom-0 right-[8%] h-64 w-64 bg-nest-400/25" />
    <div className="gradient-frame fade-up relative mx-auto max-w-2xl">
      <div className="card shine relative overflow-hidden !rounded-[calc(2.4rem-1px)]">
        <div className="grad-bg pitch-lines relative overflow-hidden px-8 pb-10 pt-9 text-center text-white sm:px-12">
          <div className="relative mx-auto w-fit rounded-[1.7rem] bg-white p-2 shadow-2xl ring-1 ring-white/40"><Logo /></div>
          <span className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-black uppercase tracking-[.18em] text-nest-100 backdrop-blur">
            <ShieldCheck size={14} /> Secure checkout · Stripe sandbox</span>
          <div className="relative mx-auto mt-7 grid h-24 w-24 place-items-center rounded-full border border-white/25 bg-white/10 shadow-[0_24px_50px_-20px_rgba(0,0,0,.7)] backdrop-blur-xl">
            {state === "checking" && <Loader2 className="animate-spin text-nest-200" size={46} />}
            {state === "paid" && <BadgeCheck className="floaty text-nest-300" size={52} />}
            {state === "failed" && <AlertTriangle className="text-rose-300" size={46} />}
          </div>
          <h1 className="relative mt-6 text-4xl font-black tracking-[-.03em] sm:text-5xl">
            {state === "checking" ? <>Verifying <span className="grad-text">payment…</span></> : state === "paid" ? <>Payment <span className="grad-text">successful!</span></> : <>Verification <span className="grad-text">failed</span></>}</h1>
          <p className="relative mx-auto mt-3 max-w-md text-emerald-50/88">{message}</p>
        </div>
        <div className="receipt-edge relative px-8 py-8 sm:px-12">
          <div className="grid gap-3 sm:grid-cols-3">
            {steps.map(({ icon: Icon, label, done }, i) => (
              <div key={label} className={`rounded-[1.4rem] border p-4 text-center transition duration-300 hover:-translate-y-1 ${done ? "border-nest-400/50 bg-nest-50 dark:bg-nest-200/10" : "border-emerald-900/10 bg-white/60 dark:border-white/10 dark:bg-white/[.04]"}`}>
                <span className={`mx-auto grid h-11 w-11 place-items-center rounded-2xl shadow-md ${done ? "bg-gradient-to-br from-nest-300 to-nest-600 text-nest-950" : "bg-slate-100 text-slate-400 dark:bg-white/10 dark:text-emerald-100/50"}`}><Icon size={19} /></span>
                <p className="mt-2.5 text-[11px] font-black uppercase tracking-[.14em] text-slate-400">Step {i + 1}</p>
                <p className="mt-0.5 text-sm font-bold leading-snug">{label}</p>
              </div>))}
          </div>
          <p className="mt-6 flex items-start gap-2.5 rounded-2xl bg-nest-50 px-4 py-3 text-left text-sm text-emerald-950/75 dark:bg-nest-200/10 dark:text-emerald-50/85">
            <Trophy size={17} className="mt-0.5 shrink-0 text-nest-600 dark:text-nest-300" />
            {state === "paid"
              ? "Your booking now shows as Paid in your dashboard with its TRF reference. The turf owner approves the slot next — you will get a notification."
              : "We confirm every payment on our server directly with Stripe, so a booking is only marked Paid after the amount and session check out."}
          </p>
          {state !== "checking" && <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={user ? dashboardPath(user.role) : "/login"} className="btn-primary">Go to my dashboard</Link>
            <Link href="/turfs" className="btn-ghost">Book another turf</Link></div>}
        </div>
      </div>
    </div>
  </section>;
}
export default function PaymentSuccessPage() { return <Suspense fallback={null}><SuccessInner /></Suspense>; }
