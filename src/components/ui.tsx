"use client";
import { useRef, type ReactNode, type MouseEvent } from "react";
import { AlertTriangle, Inbox, Star, X } from "lucide-react";
import { titleCase } from "@/lib/types";

/** Pointer-tracked CSS 3D tilt. Transform-only; disabled for touch/reduced-motion via CSS. */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: MouseEvent) => {
    const el = ref.current; if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`;
  };
  const reset = () => { if (ref.current) ref.current.style.transform = ""; };
  return <div className="tilt-wrap"><div ref={ref} onMouseMove={onMove} onMouseLeave={reset} className={`tilt ${className}`}>{children}</div></div>;
}
export function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return <div className="reveal mx-auto mb-12 max-w-3xl text-center">
    <span className="inline-flex items-center gap-3 text-[11px] font-black uppercase tracking-[.28em] text-nest-700 dark:text-nest-200">
      <span className="h-px w-10 bg-gradient-to-r from-transparent to-nest-400" />
      <span className="chip !px-4 !py-1.5 !text-[11px] uppercase tracking-[.18em]">{eyebrow}</span>
      <span className="h-px w-10 bg-gradient-to-l from-transparent to-nest-400" />
    </span>
    <h2 className="mt-5 text-4xl font-black leading-[1.04] tracking-[-.035em] sm:text-5xl">{title}</h2>
    {sub && <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-emerald-100/72 sm:text-lg">{sub}</p>}
    <span className="mx-auto mt-6 block h-1.5 w-24 rounded-full bg-gradient-to-r from-transparent via-nest-400 to-transparent shadow-[0_0_24px_rgba(101,214,30,.55)]" />
  </div>;
}
export function Stars({ value }: { value: number }) {
  return <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={15} className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-white/25"} />)}
  </span>;
}
const STATUS_COLORS: Record<string, string> = {
  approved: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
  confirmed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
  completed: "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
  rejected: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300",
  cancelled: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300",
  failed: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300",
  blocked: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300",
};
export function StatusBadge({ status }: { status?: string }) {
  const s = (status || "pending").toLowerCase();
  return <span className={`badge ${STATUS_COLORS[s] || "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-200"}`}>{titleCase(s)}</span>;
}
export function SkeletonCards({ count = 6 }: { count?: number }) {
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">{Array.from({ length: count }).map((_, i) => (
    <div key={i} className="card overflow-hidden"><div className="skeleton h-52" /><div className="space-y-3 p-5"><div className="skeleton h-5 w-3/4 rounded" /><div className="skeleton h-4 w-1/2 rounded" /><div className="skeleton h-10 rounded-full" /></div></div>))}
  </div>;
}
export function EmptyState({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return <div className="card shine mx-auto max-w-lg overflow-hidden p-10 text-center">
    <span className="grad-bg mx-auto grid h-20 w-20 place-items-center rounded-[1.7rem] text-nest-200 shadow-2xl"><Inbox size={38} /></span>
    <h3 className="relative mt-6 text-2xl font-black tracking-tight">{title}</h3>{sub && <p className="relative mt-2 text-sm leading-relaxed text-slate-600 dark:text-emerald-100/70">{sub}</p>}
    {action && <div className="relative mt-7">{action}</div>}</div>;
}
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="card mx-auto max-w-lg border-rose-200 p-10 text-center dark:border-rose-400/20" role="alert">
    <span className="mx-auto grid h-20 w-20 place-items-center rounded-[1.7rem] bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-2xl"><AlertTriangle size={38} /></span>
    <h3 className="relative mt-6 text-2xl font-black tracking-tight">Something went wrong</h3>
    <p className="relative mt-2 text-sm leading-relaxed text-slate-600 dark:text-emerald-100/70">{message}</p>
    {onRetry && <button onClick={onRetry} className="btn-primary relative mt-7">Try again</button>}</div>;
}
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-[80] flex items-end justify-center bg-nest-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
    <div className="fade-up gradient-frame max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[2.4rem] bg-white p-6 shadow-2xl dark:bg-[#0a2e1e] sm:rounded-[2.4rem] sm:p-8" onClick={(e) => e.stopPropagation()}>
      <div className="relative mb-6 flex items-start justify-between gap-4 border-b border-emerald-900/10 pb-5 dark:border-white/10"><div><span className="chip">TurfNest</span><h3 className="mt-3 text-3xl font-black tracking-tight">{title}</h3></div>
        <button onClick={onClose} aria-label="Close dialog" className="rounded-full bg-nest-50 p-2.5 shadow-sm transition hover:rotate-90 hover:bg-nest-100 dark:bg-white/10"><X size={18} /></button></div>
      {children}
    </div></div>;
}
export function StatCard({ icon, label, value, hint }: { icon: ReactNode; label: string; value: ReactNode; hint?: string }) {
  return <Tilt className="h-full"><div className="card shine h-full overflow-hidden p-6"><div className="lift relative">
    <span className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-nest-300/25 blur-2xl" />
    <div className="relative flex items-center justify-between"><span className="grad-bg rounded-[1.25rem] p-3 text-nest-200 shadow-[0_18px_34px_-18px_rgba(11,81,50,.85)]">{icon}</span>{hint && <span className="chip">{hint}</span>}</div>
    <p className="relative mt-6 text-4xl font-black tracking-[-.04em]">{value}</p><p className="relative mt-1.5 text-sm font-bold text-slate-600 dark:text-emerald-100/70">{label}</p>
    <span className="relative mt-5 block h-1 w-16 rounded-full bg-gradient-to-r from-nest-500 to-lime-300" />
  </div></div></Tilt>;
}
