"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CreditCard, Globe2, Loader2, Lock, Mail, ShieldCheck, UserRound } from "lucide-react";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { apiPost } from "@/lib/api";
import { money } from "@/lib/types";

/** TurfNest Matchday Checkout card form — Stripe Elements embedded in
 *  our own premium payment page. The server creates the PaymentIntent
 *  (amount from the booking, never the browser) and re-verifies it
 *  after confirmation. Card data only ever lives inside Stripe's
 *  iframe — TurfNest never sees or stores card numbers. */

export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";

let stripePromise: Promise<Stripe | null> | null = null;
function getStripe() {
  if (!STRIPE_PUBLISHABLE_KEY) return null;
  if (!stripePromise) stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  return stripePromise;
}

const inputCls =
  "w-full rounded-2xl border border-emerald-900/12 bg-white py-3.5 pl-11 pr-4 font-semibold text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,.9),0_12px_28px_-22px_rgba(6,40,26,.7)] outline-none transition duration-300 placeholder:font-medium placeholder:text-slate-400 hover:border-nest-400 focus:-translate-y-px focus:border-nest-500 focus:ring-4 focus:ring-nest-300/35 dark:border-white/12 dark:bg-white/95";
const labelCls = "mb-2 block text-[11px] font-black uppercase tracking-[.18em] text-slate-400 dark:text-emerald-100/50";
const fieldIconCls = "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-nest-600";

function CardForm({ bookingId, turfId, purpose = "booking", amount, payerName, payerEmail }: {
  bookingId?: string; turfId?: string; purpose?: "booking" | "turf_fee";
  amount: number; payerName?: string; payerEmail?: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [email, setEmail] = useState(payerEmail || "");
  const [name, setName] = useState(payerName || "");
  const [country, setCountry] = useState("BD");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || paying) return;
    setPaying(true);
    try {
      // Server creates the PaymentIntent from the stored booking amount.
      const r = purpose === "turf_fee"
        ? await apiPost<Record<string, unknown>>("/payments/turf-fee/payment-intent", { turfId })
        : await apiPost<Record<string, unknown>>("/payments/payment-intent", { bookingId });
      const d = (r.data as Record<string, unknown>) || {};
      const clientSecret = String(d.clientSecret || (r.raw as Record<string, unknown>)?.clientSecret || "");
      if (!clientSecret) throw new Error("Could not start payment. Please try again.");

      const cardElement = elements.getElement(CardElement);
      if (!cardElement) throw new Error("Card form is not ready yet.");
      const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: { name, email, address: { country } },
        },
      });
      if (confirmError) {
        toast.error(confirmError.message || "Payment failed. Check the card and try again.");
        return;
      }
      if (paymentIntent?.status === "succeeded") {
        // Server re-retrieves the intent from Stripe and checks
        // status + amount + booking metadata before marking Paid.
        await apiPost(purpose === "turf_fee" ? "/payments/turf-fee/verify-intent" : "/payments/verify-intent",
          { paymentIntentId: paymentIntent.id });
        toast.success(purpose === "turf_fee"
          ? "Turf publish fee paid. Admin can now approve and publish this turf."
          : "Payment verified. Your booking is paid!");
        router.push(purpose === "turf_fee" ? "/dashboard/owner/turfs" : "/dashboard/player/bookings");
        return;
      }
      toast.error("Payment is still processing. Check My bookings in a moment.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-7 space-y-5 text-left">
      <div>
        <label className={labelCls} htmlFor="pay-email">Contact email</label>
        <div className="relative">
          <Mail size={18} className={fieldIconCls} />
          <input id="pay-email" type="email" required placeholder="email@example.com" value={email}
            onChange={(e) => setEmail(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div>
        <span className={labelCls}>Card details</span>
        <div className="gradient-frame !rounded-[1.6rem]">
          <div className="relative overflow-hidden !rounded-[calc(1.6rem-1px)] bg-gradient-to-br from-nest-950 via-nest-900 to-nest-800 p-5 text-white">
            <div aria-hidden className="pointer-events-none absolute -right-14 -top-16 h-40 w-40 rounded-full bg-nest-300/25 blur-3xl" />
            <div className="relative mb-4 flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-nest-300 to-nest-500 text-nest-950 shadow-lg">
                <CreditCard size={19} />
              </span>
              <span className="font-black tracking-tight">Card</span>
              <span className="ml-auto flex gap-1.5">
                {["VISA", "MC", "AMEX"].map((b) => (
                  <span key={b} className="rounded-md bg-white/12 px-2 py-1 text-[10px] font-black tracking-wider text-nest-100 ring-1 ring-white/20">{b}</span>
                ))}
              </span>
            </div>
            <div className="relative rounded-2xl bg-white px-4 py-4 shadow-[inset_0_2px_10px_rgba(6,40,26,.12)] ring-1 ring-white/40 transition focus-within:ring-4 focus-within:ring-nest-300/60">
              <CardElement options={{
                // No Stripe Link/autofill — card only, no "Add a card" modal.
                disableLink: true,
                hidePostalCode: true,
                style: {
                  base: { fontSize: "16px", color: "#0f172a", fontWeight: "600", "::placeholder": { color: "#94a3b8" }, iconColor: "#2f8f10" },
                  invalid: { color: "#dc2626", iconColor: "#dc2626" },
                },
              }} />
            </div>
            <p className="relative mt-3.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-50/70">
              <ShieldCheck size={13} className="text-nest-300" />
              Encrypted by Stripe — TurfNest never sees your card number.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-[1.4fr_1fr]">
        <div>
          <label className={labelCls} htmlFor="pay-name">Cardholder name</label>
          <div className="relative">
            <UserRound size={18} className={fieldIconCls} />
            <input id="pay-name" type="text" required placeholder="Full name on card" value={name}
              onChange={(e) => setName(e.target.value)} className={inputCls} />
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="pay-country">Country</label>
          <div className="relative">
            <Globe2 size={18} className={fieldIconCls} />
            <select id="pay-country" value={country} onChange={(e) => setCountry(e.target.value)} className={`${inputCls} appearance-none`}>
              <option value="BD">Bangladesh</option>
              <option value="US">United States</option>
              <option value="IN">India</option>
              <option value="GB">United Kingdom</option>
            </select>
          </div>
        </div>
      </div>

      <button type="submit" disabled={!stripe || paying}
        className="btn-primary group w-full !py-4.5 text-base disabled:opacity-60">
        {paying ? <Loader2 className="animate-spin" size={20} /> : <Lock size={18} className="transition group-hover:scale-110" />}
        {paying ? "Processing payment…" : `Pay ${money(amount)} securely`}
      </button>
      <p className="text-center text-xs leading-relaxed text-slate-500 dark:text-emerald-100/60">
        Stripe sandbox · test card <b className="font-mono">4242 4242 4242 4242</b>, any future date &amp; CVC.
      </p>
    </form>
  );
}

export default function StripeCardForm(props: {
  bookingId?: string; turfId?: string; purpose?: "booking" | "turf_fee";
  amount: number; payerName?: string; payerEmail?: string;
}) {
  const stripe = useMemo(getStripe, []);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!stripe || !mounted) return (
    <p className="mt-6 flex items-center gap-2 rounded-2xl bg-nest-50 px-4 py-4 text-sm font-semibold text-emerald-950/75 dark:bg-nest-200/10 dark:text-emerald-50/85">
      <Loader2 className="animate-spin" size={16} /> Preparing secure card payment…
    </p>
  );
  return (
    <Elements stripe={stripe}>
      <CardForm {...props} />
    </Elements>
  );
}
