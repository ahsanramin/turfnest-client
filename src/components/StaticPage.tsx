import type { ReactNode } from "react";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { SectionHead } from "./ui";

export function PageHero({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return <section className="relative overflow-hidden px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12">
    <div className="grad-bg pitch-lines page-hero-panel relative mx-auto max-w-7xl overflow-hidden rounded-[2.6rem] px-5 py-14 text-white sm:px-10 sm:py-20">
      <div className="orb -left-20 top-0 h-72 w-72 bg-nest-200/30" />
      <div className="orb -right-16 bottom-0 h-80 w-80 bg-lime-300/25" />
      <div aria-hidden className="page-hero-logo pointer-events-none absolute -right-4 top-1/2 hidden -translate-y-1/2 rotate-[-3deg] items-center gap-4 lg:flex">
        <span className="text-right leading-none">
          <span className="block text-5xl font-black tracking-[-.045em] text-white drop-shadow-xl">Turf<span className="text-nest-200">Nest</span></span>
          <span className="mt-2 block text-[10px] font-black uppercase tracking-[.34em] text-nest-100/90">Book · Play · Repeat</span>
        </span>
        <Image src="/turfnest-logo.webp" alt="" width={1000} height={652}
          className="w-64 rounded-[2rem] bg-white/95 object-contain p-3 opacity-95 shadow-2xl ring-1 ring-white/40" />
      </div>
      <div className="relative max-w-4xl lg:pr-[30rem]">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-black uppercase tracking-[.2em] text-nest-100">
          <Sparkles size={14} className="text-nest-200" /> {eyebrow}
        </span>
        <h1 className="page-hero-title mt-6 text-5xl font-black leading-[.98] tracking-[-.045em] sm:text-6xl lg:text-7xl">{title}</h1>
        {sub && <p className="mt-5 max-w-2xl text-base leading-relaxed text-emerald-50/88 sm:text-lg">{sub}</p>}
        <span className="mt-8 block h-1.5 w-32 rounded-full bg-gradient-to-r from-nest-200 via-lime-300 to-transparent shadow-[0_0_28px_rgba(183,243,74,.65)]" />
      </div>
    </div>
  </section>;
}

export function Prose({ sections }: { sections: { h: string; p: string[] }[] }) {
  return <div className="gradient-frame mx-auto max-w-4xl">
    <div className="card space-y-0 overflow-hidden p-7 sm:p-11">
      {sections.map((s, index) => <section key={s.h} className="relative grid gap-4 border-b border-emerald-900/10 py-8 first:pt-0 last:border-b-0 last:pb-0 dark:border-white/10 sm:grid-cols-[4.5rem_1fr]">
        <span className="prose-num grad-bg grid h-14 w-14 place-items-center rounded-[1.35rem] text-lg font-black text-nest-200 shadow-xl">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="relative">
          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">{s.h}</h2>
          {s.p.map((para, i) => <p key={i} className="mt-3 leading-8 text-slate-600 dark:text-emerald-100/76">{para}</p>)}
        </div>
      </section>)}
    </div>
  </div>;
}

export { SectionHead };
