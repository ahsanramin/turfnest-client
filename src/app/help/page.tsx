"use client";
import { useState } from "react";
import Link from "next/link";
import { CalendarCheck2, ChevronDown, CreditCard, Search, ShieldCheck, UserRound } from "lucide-react";
import { FAQS } from "@/lib/data";
import { PageHero } from "@/components/StaticPage";
import { Tilt } from "@/components/ui";
const TOPICS = [
  [CalendarCheck2, "Booking a slot", "Choose a turf, date and green slot, then confirm. Login is required to book; guests can browse freely."],
  [CreditCard, "Payments", "Checkout runs on Stripe sandbox. Test card 4242 4242 4242 4242, any future date and CVC. The server verifies every payment."],
  [ShieldCheck, "Double-booking protection", "Availability is checked on the server and locked by a database constraint — one slot, one booking, always."],
  [UserRound, "Accounts & roles", "Players book, owners list grounds, admins approve."],
] as const;
export default function HelpPage() {
  const [open, setOpen] = useState(0);
  return <><PageHero eyebrow="Help centre" title={<>How can we <span className="grad-text">help you play?</span></>} sub="Guides for booking, payments, accounts and owner tools." />
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{TOPICS.map(([Icon, t, d]) => (
        <Tilt key={t} className="h-full"><div className="card shine h-full overflow-hidden p-7">
          <span className="grad-bg relative inline-grid place-items-center rounded-[1.25rem] p-3.5 text-nest-200 shadow-xl"><Icon size={22} /></span>
          <h2 className="mt-4 font-black">{t}</h2><p className="mt-2 text-sm text-slate-600 dark:text-emerald-100/70">{d}</p></div></Tilt>))}
      </div>
      <h2 className="mt-16 text-center text-3xl font-black">Frequently asked questions</h2>
      <div className="mx-auto mt-8 max-w-3xl space-y-3">{FAQS.map((f, i) => (
        <div key={f.q} className={`card faq-card overflow-hidden ${open === i ? "ring-2 ring-nest-400/50" : ""}`}>
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="relative flex w-full items-center justify-between gap-4 p-6 text-left font-black">{f.q}
            <ChevronDown className={`shrink-0 transition ${open === i ? "rotate-180" : ""}`} /></button>
          {open === i && <p className="fade-up relative px-6 pb-6 text-sm leading-7 text-slate-600 dark:text-emerald-100/75">{f.a}</p>}
        </div>))}
      </div>
      <div className="grad-bg pitch-lines premium-panel mt-16 rounded-[2.8rem] p-10 text-center text-white sm:p-14">
        <Search className="mx-auto text-nest-200" size={32} />
        <h2 className="mt-3 text-3xl font-black">Still stuck?</h2>
        <p className="mx-auto mt-2 max-w-lg text-emerald-50/90">Message the admin directly — a human (and fellow player) will sort it out.</p>
        <Link href="/contact" className="btn-primary mt-6 !bg-none !bg-nest-200 !text-nest-900">Contact support</Link>
      </div>
    </section></>;
}
