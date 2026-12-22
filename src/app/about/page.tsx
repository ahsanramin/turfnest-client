import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck2, ShieldCheck, Trophy, Users } from "lucide-react";
import { ADMIN_INFO } from "@/lib/data";
import { PageHero, Prose } from "@/components/StaticPage";
import { StatCard } from "@/components/ui";
export const metadata: Metadata = { title: "About TurfNest" };
export default function AboutPage() {
  return <><PageHero eyebrow="About TurfNest" title={<>Built so no match dies to a <span className="grad-text">double booking</span></>} sub="TurfNest lets players book grounds, owners manage their turfs, and admins check every listing — in one place." />
  <section className="mx-auto max-w-7xl px-4 sm:px-6">
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={<Trophy size={22} />} label="Partner turfs & courts" value="120+" />
      <StatCard icon={<CalendarCheck2 size={22} />} label="Matches booked" value="25,000+" />
      <StatCard icon={<Users size={22} />} label="Players in the nest" value="48,000+" />
      <StatCard icon={<ShieldCheck size={22} />} label="Double bookings allowed" value="0" hint="by design" />
    </div>
    <div className="mt-12"><Prose sections={[
      { h: "The problem", p: ["Booking a turf in Bangladesh usually means phone calls and Facebook messages. Nobody can see which slots are actually free, whether payment was received, or whether the owner confirmed — and two teams can be promised the same hour."] },
      { h: "Our answer", p: ["TurfNest shows live slot availability, takes secure sandbox payment verified on the server, and gives every role its own dashboard: players book and review, owners manage turfs and approvals, and the admin keeps listings honest.", "One slot can only ever hold one active booking — enforced by the database, not by hope."] },
      { h: "Meet the founder", p: [`${ADMIN_INFO.name} is a full-stack developer and the platform admin. He personally reviews turf listings so players can trust every ground in the nest.`] },
    ]} /></div>
    <div className="mt-12 text-center"><Link href="/turfs" className="btn-primary">Explore turfs</Link></div>
  </section></>;
}
