import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { ARTICLES } from "@/lib/data";
import { PageHero } from "@/components/StaticPage";
import { Tilt } from "@/components/ui";
export const metadata: Metadata = { title: "Articles" };
export default function ArticlesPage() {
  const [first, ...rest] = ARTICLES;
  return <><PageHero eyebrow="Nest journal" title={<>Guides from <span className="grad-text">inside the nest</span></>} sub="Turf guides, coaching tactics and the engineering that keeps your slot safe." />
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <Tilt><Link href={`/articles/${first.slug}`} className="card group grid overflow-hidden md:grid-cols-2">
        <div className="h-64 overflow-hidden md:h-full">{/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={first.src} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div>
        <div className="p-8 sm:p-10"><span className="chip">{first.tag} · Featured</span>
          <h2 className="mt-4 text-3xl font-black leading-tight">{first.title}</h2>
          <p className="mt-3 text-slate-600 dark:text-emerald-100/75">{first.excerpt}</p>
          <p className="mt-5 inline-flex items-center gap-2 font-bold text-nest-700 dark:text-nest-200"><Clock3 size={16} /> {first.mins} min read <ArrowRight size={16} /></p></div>
      </Link></Tilt>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{rest.map((a) => (
        <Tilt key={a.slug} className="h-full"><Link href={`/articles/${a.slug}`} className="card block h-full overflow-hidden">
          <div className="h-44 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={a.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 hover:scale-110" /></div>
          <div className="p-6"><span className="chip">{a.tag}</span><h2 className="mt-3 text-lg font-black leading-snug">{a.title}</h2>
            <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-emerald-100/70">{a.excerpt}</p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-nest-700 dark:text-nest-200"><Clock3 size={13} /> {a.mins} min read <ArrowRight size={13} /></p></div>
        </Link></Tilt>))}
      </div>
    </section></>;
}
