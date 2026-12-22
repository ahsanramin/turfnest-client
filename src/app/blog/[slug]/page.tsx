import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ARTICLES } from "@/lib/data";
export function generateStaticParams() { return ARTICLES.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const a = ARTICLES.find((x) => x.slug === slug);
  return { title: a ? `${a.title} — TurfNest Blog` : "TurfNest Blog", description: a?.excerpt };
}
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) notFound();
  const others = ARTICLES.filter((x) => x.slug !== slug);
  return <article className="premium-section mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
    <Link href="/blog" className="inline-flex items-center gap-1.5 font-bold text-nest-700 dark:text-nest-200"><ArrowLeft size={16} /> All articles</Link>
    <span className="chip ml-3">{a.tag}</span><span className="ml-2 text-sm font-semibold text-slate-500">{a.read}</span>
    <h1 className="mt-6 max-w-4xl text-5xl font-black leading-[1.02] tracking-[-.04em] sm:text-6xl">{a.title}</h1>
    <p className="mt-4 text-lg text-slate-600 dark:text-emerald-100/75">{a.excerpt}</p>
    <div className="gradient-frame mt-10"><div className="shine relative overflow-hidden rounded-[2.4rem] shadow-2xl">{/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={a.src} alt="" className="h-[460px] w-full object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-nest-950/55 to-transparent" /></div></div>
    <div className="card mt-8 space-y-6 overflow-hidden p-8 text-[17px] leading-8 text-slate-700 dark:text-emerald-50/90 sm:p-12">
      {a.body.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}
    </div>
    <div className="mt-10 flex flex-wrap gap-3"><Link href="/turfs" className="btn-primary">Browse turfs <ArrowRight size={16} /></Link>
      {others.map((o) => <Link key={o.slug} href={`/blog/${o.slug}`} className="btn-ghost">{o.title}</Link>)}</div>
  </article>;
}
