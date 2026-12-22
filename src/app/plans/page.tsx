import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { PLANS } from "@/lib/data";
import { money } from "@/lib/types";
import { PageHero } from "@/components/StaticPage";
import { Tilt } from "@/components/ui";
export const metadata: Metadata = { title: "Plans & Pricing" };
export default function PlansPage() {
  return <><PageHero eyebrow="Plans & pricing" title={<>Pay for play, <span className="grad-text">not for promises</span></>} sub="Transparent plans for players and owners. Booking payments run in Stripe sandbox mode during the assessment demo." />
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <div className="grid items-stretch gap-6 lg:grid-cols-3">{PLANS.map((p) => (
        <Tilt key={p.name} className="h-full"><div className={`relative h-full rounded-[2rem] p-8 ${p.featured ? "grad-bg text-white shadow-2xl shadow-emerald-900/40" : "card"}`}>
          {p.featured && <span className="badge absolute -top-3 left-1/2 -translate-x-1/2 bg-nest-200 px-4 py-1 text-nest-900">Most popular</span>}
          <h2 className="text-xl font-black">{p.name}</h2><p className={`mt-1 text-sm ${p.featured ? "text-emerald-50/85" : "text-slate-600 dark:text-emerald-100/70"}`}>{p.tagline}</p>
          <p className="mt-6"><span className="text-5xl font-black">{money(p.price)}</span><span className="font-semibold opacity-70"> /{p.period}</span></p>
          <ul className="mt-6 space-y-3 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2.5"><BadgeCheck size={18} className="shrink-0 text-nest-400" />{f}</li>)}</ul>
          <Link href="/register" className={`${p.featured ? "btn-primary !bg-none !bg-nest-200 !text-nest-900" : "btn-ghost"} mt-8 w-full`}>{p.cta}</Link>
        </div></Tilt>))}
      </div>
      <p className="mx-auto mt-10 flex max-w-2xl items-start gap-3 text-center text-sm text-slate-600 dark:text-emerald-100/70">
        <ShieldCheck className="mt-0.5 shrink-0 text-nest-500" /> Every booking payment is created and verified on the TurfNest server with Stripe — the amount always comes from the booking itself, never from the browser.</p>
    </section></>;
}
