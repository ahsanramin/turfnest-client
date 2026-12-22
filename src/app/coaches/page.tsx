import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { COACHES } from "@/lib/data";
import { money } from "@/lib/types";
import { PageHero } from "@/components/StaticPage";
import { Stars, Tilt } from "@/components/ui";
export const metadata: Metadata = { title: "Experts & Coaches" };
export default function CoachesPage() {
  return <><PageHero eyebrow="Experts & coaches" title={<>Learn from people who <span className="grad-text">played the game</span></>} sub="Licensed coaches training at TurfNest partner grounds. Book a turf, add a coach, level up your whole squad." />
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{COACHES.map((c) => (
        <Tilt key={c.name} className="h-full"><article className="card h-full overflow-hidden">
          <div className="relative h-56 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.src} alt={c.name} className="h-full w-full object-cover" />
            <span className="chip absolute left-3 top-3 !bg-white/90">{c.sport}</span>
            <span className="badge absolute right-3 top-3 bg-nest-200 text-nest-900"><BadgeCheck size={12} className="mr-1" /> Certified</span></div>
          <div className="p-6"><h2 className="text-lg font-black">{c.name}</h2><p className="text-sm font-semibold text-nest-700 dark:text-nest-200">{c.exp}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-emerald-100/70">{c.bio}</p>
            <div className="mt-4 flex items-center justify-between"><Stars value={c.rating} /><span className="font-black">{money(c.price)}<span className="text-xs font-medium text-slate-500">/session</span></span></div>
            <Link href={`/turfs?sport=${c.sport.toLowerCase()}`} className="btn-primary mt-5 w-full !py-2.5 text-sm">Book a {c.sport} turf <ArrowRight size={15} /></Link></div>
        </article></Tilt>))}
      </div>
      <div className="grad-bg mt-14 rounded-[2.5rem] p-10 text-center text-white">
        <h2 className="text-3xl font-black">Are you a certified coach?</h2>
        <p className="mx-auto mt-2 max-w-xl text-emerald-50/90">Join the TurfNest coaching roster and get discovered by thousands of players booking every week.</p>
        <Link href="/contact" className="btn-primary mt-6 !bg-none !bg-nest-200 !text-nest-900">Apply to coach</Link>
      </div>
    </section></>;
}
