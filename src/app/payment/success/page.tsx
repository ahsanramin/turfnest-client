"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, BadgeCheck, Loader2 } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api";
import { dashboardPath, useAuth } from "@/components/AuthProvider";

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
  return <section className="relative overflow-hidden px-4 py-24 text-center">
    <div className="orb left-1/2 top-6 h-72 w-72 -translate-x-1/2 bg-nest-300/35" />
    <div className="card shine fade-up relative mx-auto max-w-xl overflow-hidden p-10 sm:p-12">
      {state === "checking" && <Loader2 className="mx-auto animate-spin text-nest-600 dark:text-nest-300" size={60} />}
      {state === "paid" && <BadgeCheck className="floaty mx-auto text-nest-500" size={64} />}
      {state === "failed" && <AlertTriangle className="mx-auto text-rose-500" size={60} />}
      <h1 className="relative mt-7 text-4xl font-black tracking-tight">{state === "checking" ? "Verifying payment…" : state === "paid" ? "Payment successful!" : "Verification failed"}</h1>
      <p className="mt-3 text-slate-600 dark:text-emerald-100/75">{message}</p>
      {state !== "checking" && <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={user ? dashboardPath(user.role) : "/login"} className="btn-primary">Go to my dashboard</Link>
        <Link href="/turfs" className="btn-ghost">Book another turf</Link></div>}
    </div>
  </section>;
}
export default function PaymentSuccessPage() { return <Suspense fallback={null}><SuccessInner /></Suspense>; }
