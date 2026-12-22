import type { ReactNode } from "react";
import { SectionHead } from "./ui";
export function PageHero({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return <section className="relative overflow-hidden py-16 sm:py-20">
    <div className="orb -left-20 top-0 h-64 w-64 bg-nest-300/35" /><div className="orb -right-16 bottom-0 h-72 w-72 bg-lime-300/25" />
    <div className="relative mx-auto max-w-7xl px-4 sm:px-6"><SectionHead eyebrow={eyebrow} title={title} sub={sub} /></div>
  </section>;
}
export function Prose({ sections }: { sections: { h: string; p: string[] }[] }) {
  return <div className="card mx-auto max-w-3xl space-y-8 p-8 sm:p-10">
    {sections.map((s) => <section key={s.h}><h2 className="text-2xl font-black">{s.h}</h2>
      {s.p.map((para, i) => <p key={i} className="mt-3 leading-relaxed text-slate-600 dark:text-emerald-100/75">{para}</p>)}</section>)}
  </div>;
}
