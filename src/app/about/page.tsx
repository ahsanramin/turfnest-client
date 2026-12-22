import type { Metadata } from "next";
import Link from "next/link";
import { ADMIN_INFO } from "@/lib/data";
import { BadgeCheck, ShieldCheck, Users } from "lucide-react";
import { Tilt } from "@/components/ui";
import { PageHero, Prose } from "@/components/StaticPage";
export const metadata: Metadata = { title: "About TurfNest" };
export default function AboutPage() {
  return <><PageHero eyebrow="About TurfNest" title={<>Built so no match dies to a <span className="grad-text">double booking</span></>} sub="TurfNest lets players book grounds, owners manage their turfs, and admins check every listing — in one place." />
  <section className="mx-auto max-w-7xl px-4 sm:px-6">
    <div className="relative mt-4 overflow-hidden rounded-[2.5rem] shadow-2xl">{/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1600&auto=format&fit=crop" alt="Athletes competing" className="h-[360px] w-full object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-nest-950/75 via-transparent to-transparent" />
      <span className="absolute bottom-6 left-6 right-6 text-2xl font-black text-white sm:text-3xl">Real grounds. Real slots. <span className="text-nest-200">No double bookings.</span></span></div>
    <div className="mt-10 grid gap-5 md:grid-cols-3">
      {[[ShieldCheck, "Server-verified", "Payments and slot locks are enforced by the server and database, not by trust alone."], [BadgeCheck, "Admin-approved", "Every turf listing is checked by the admin before players can book it."], [Users, "Three dashboards", "Players, owners and admin each get their own pages, data and permissions."]].map(([Icon, t, d]) => { const I = Icon as typeof ShieldCheck; return (
        <Tilt key={t as string} className="h-full"><div className="card h-full p-6"><span className="grad-bg inline-grid place-items-center rounded-2xl p-3 text-nest-200 shadow-lg"><I size={22} /></span>
        <h2 className="mt-4 text-xl font-black">{t as string}</h2><p className="mt-1.5 text-sm text-slate-600 dark:text-emerald-100/70">{d as string}</p></div></Tilt>); })}
    </div>
    <div className="mt-12"><Prose sections={[
      { h: "The problem", p: ["Booking a turf in Bangladesh usually means phone calls and Facebook messages. Nobody can see which slots are actually free, whether payment was received, or whether the owner confirmed — and two teams can be promised the same hour."] },
      { h: "Our answer", p: ["TurfNest shows live slot availability, takes secure sandbox payment verified on the server, and gives every role its own dashboard: players book and review, owners manage turfs and approvals, and the admin keeps listings honest.", "One slot can only ever hold one active booking — enforced by the database, not by hope."] },
      { h: "Meet the founder", p: [`${ADMIN_INFO.name} is a full-stack developer and the platform admin. He personally reviews turf listings so players can trust every ground in the nest.`] },
    ]} /></div>
    <div className="mt-12 text-center"><Link href="/turfs" className="btn-primary">Explore turfs</Link></div>
  </section></>;
}
