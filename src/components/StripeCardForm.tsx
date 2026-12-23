"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CreditCard, Loader2, Lock } from "lucide-react";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { apiPost } from "@/lib/api";
import { money } from "@/lib/types";

/** Embedded Stripe Elements card form, following the same pattern as
 *  Ahsan's LegalEase payment page: contact email, CardElement,
 *  cardholder name and country on our own page; the server creates the
 *  PaymentIntent (amount from the booking, never the browser) and
 *  re-verifies it after confirmation. Card data only ever lives inside
 *  Stripe's iframe — TurfNest never sees or stores card numbers. */

export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";

let stripePromise: Promise<Stripe | null> | null = null;
function getStripe() {
  if (!STRIPE_PUBLISHABLE_KEY) return null;
  if (!stripePromise) stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  return stripePromise;
}

const inputCls =
  "w-full rounded-xl border border-emerald-900/12 bg-white px-4 py-3 font-semibold text-slate-900 shadow-sm outline-none transition focus:border-nest-500 focus:ring-2 focus:ring-nest-300/50 dark:border-white/12 dark:bg-white/95";
const labelCls = "mb-2 block text-[11px] font-black uppercase tracking-[.16em] text-slate-400";

function CardForm({ bookingId, amount, payerName, payerEmail }: {
  bookingId: string; amount: number; payerName?: string; payerEmail?: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [email, setEmail] = useState(payerEmail || "");
  const [name, setName] = useState(payerName || "");
  const [country, setCountry] = useState("BD");
  const [saveInfo, setSaveInfo] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || paying) return;
    setPaying(true);
    try {
      // Server creates the PaymentIntent from the stored booking amount.
      const r = await apiPost<Record<string, unknown>>("/payments/payment-intent", { bookingId });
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
        await apiPost("/payments/verify-intent", { paymentIntentId: paymentIntent.id });
        toast.success("Payment verified. Your booking is paid!");
        router.push("/dashboard/player/bookings");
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
    <form onSubmit={submit} className="mt-6 space-y-5 text-left">
      <div>
        <label className={labelCls} htmlFor="pay-email">Contact information</label>
        <input id="pay-email" type="email" required placeholder="email@example.com" value={email}
          onChange={(e) => setEmail(e.target.value)} className={inputCls} />
      </div>

      <div>
        <span className={labelCls}>Payment method</span>
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm dark:border-white/10">
          <div className="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-3 font-bold text-slate-800">
            <CreditCard size={18} className="text-nest-600" /> Card
            <span className="ml-auto text-[11px] font-black uppercase tracking-wider text-slate-400">Visa · Mastercard · Amex</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3.5 transition hover:border-nest-400">
            <CardElement options={{
              style: {
                base: { fontSize: "16px", color: "#0f172a", "::placeholder": { color: "#94a3b8" }, iconColor: "#16a34a" },
                invalid: { color: "#dc2626", iconColor: "#dc2626" },
              },
            }} />
          </div>
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="pay-name">Cardholder name</label>
        <input id="pay-name" type="text" required placeholder="Full name on card" value={name}
          onChange={(e) => setName(e.target.value)} className={inputCls} />
      </div>

      <div>
        <label className={labelCls} htmlFor="pay-country">Country or region</label>
        <select id="pay-country" value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls}>
          <option value="BD">Bangladesh</option>
          <option value="US">United States</option>
          <option value="IN">India</option>
          <option value="GB">United Kingdom</option>
        </select>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-500 dark:text-emerald-100/70">
        <input type="checkbox" checked={saveInfo} onChange={(e) => setSaveInfo(e.target.checked)}
          className="h-4 w-4 accent-emerald-600" />
        Save my information for faster checkout
      </label>

      <button type="submit" disabled={!stripe || paying} className="btn-primary w-full !py-4 text-base disabled:opacity-60">
        {paying ? <Loader2 className="animate-spin" size={19} /> : <CreditCard size={19} />}
        {paying ? "Processing payment…" : `Pay ${money(amount)}`}
      </button>
      <p className="flex items-start justify-center gap-1.5 text-center text-xs leading-relaxed text-slate-500 dark:text-emerald-100/60">
        <Lock size={13} className="mt-0.5 shrink-0" />
        Pay securely on this site. Card details go directly to Stripe — TurfNest never sees or stores your card number.
        Stripe sandbox · test card 4242 4242 4242 4242, any future date &amp; CVC.
      </p>
    </form>
  );
}

export default function StripeCardForm(props: {
  bookingId: string; amount: number; payerName?: string; payerEmail?: string;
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
