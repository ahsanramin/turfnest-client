import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ARTICLES } from "@/lib/data";
import { PageHero } from "@/components/StaticPage";
import { Tilt } from "@/components/ui";
export const metadata: Metadata = { title: "TurfNest Blog — Tips & Articles" };
export default function BlogPage() {
  return <><PageHero eyebrow="Blog" title={<>Latest tips & <span className="grad-text">articles</span></>} sub="Practical guides for players booking grounds and owners listing them." />
  <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6"><div className="grid gap-6 md:grid-cols-3">
    {ARTICLES.map((a) => <Tilt key={a.slug}><Link href={`/blog/${a.slug}`} className="card group block h-full overflow-hidden">
      <span className="relative block h-52 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={a.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        <span className="chip absolute left-4 top-4 !bg-white/90">{a.tag}</span></span>
      <span className="lift block p-6"><span className="text-xs font-bold uppercase tracking-widest text-nest-600 dark:text-nest-300">{a.read}</span>
        <strong className="mt-2 block text-xl font-black leading-snug">{a.title}</strong>
        <span className="mt-2 block text-sm text-slate-600 dark:text-emerald-100/70">{a.excerpt}</span>
        <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-nest-700 dark:text-nest-200">Read article <ArrowRight size={15} /></span></span>
    </Link></Tilt>)}
  </div></section></>;
}
