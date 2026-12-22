import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { ARTICLES } from "@/lib/data";
export function generateStaticParams() { return ARTICLES.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const a = ARTICLES.find((x) => x.slug === slug);
  return { title: a?.title || "Article", description: a?.excerpt };
}
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = ARTICLES.find((x) => x.slug === slug);
  if (!article) notFound();
  const more = ARTICLES.filter((x) => x.slug !== slug).slice(0, 2);
  return <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
    <Link href="/articles" className="inline-flex items-center gap-2 font-semibold text-nest-700 dark:text-nest-200"><ArrowLeft size={16} /> All articles</Link>
    <span className="chip mt-8">{article.tag}</span>
    <h1 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">{article.title}</h1>
    <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-emerald-100/60"><Clock3 size={15} /> {article.mins} minute read · TurfNest Journal</p>
    <div className="mt-8 overflow-hidden rounded-[2rem] shadow-2xl">{/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={article.src} alt="" className="h-80 w-full object-cover" /></div>
    <div className="card mt-8 space-y-5 p-8 text-lg leading-relaxed text-slate-700 dark:text-emerald-50/85 sm:p-10">
      <p className="font-semibold">{article.excerpt}</p>
      {article.body.map((p, i) => <p key={i}>{p}</p>)}
    </div>
    <h2 className="mt-14 text-2xl font-black">Keep reading</h2>
    <div className="mt-5 grid gap-5 sm:grid-cols-2">{more.map((a) => (
      <Link key={a.slug} href={`/articles/${a.slug}`} className="card group overflow-hidden">
        <div className="h-36 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={a.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" /></div>
        <div className="p-5"><span className="chip">{a.tag}</span><h3 className="mt-2 font-black">{a.title}</h3>
          <p className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-nest-700 dark:text-nest-200">Read article <ArrowRight size={14} /></p></div>
      </Link>))}
    </div>
  </article>;
}
