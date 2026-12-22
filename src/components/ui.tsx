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
  return <div className="mx-auto mb-10 max-w-2xl text-center">
    <span className="chip">{eyebrow}</span>
    <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{title}</h2>
    {sub && <p className="mt-3 text-slate-600 dark:text-emerald-100/70">{sub}</p>}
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
  return <div className="card mx-auto max-w-lg p-10 text-center"><Inbox className="mx-auto text-nest-500" size={44} />
    <h3 className="mt-4 text-xl font-bold">{title}</h3>{sub && <p className="mt-2 text-sm text-slate-600 dark:text-emerald-100/70">{sub}</p>}
    {action && <div className="mt-6">{action}</div>}</div>;
}
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="card mx-auto max-w-lg border-rose-200 p-10 text-center dark:border-rose-400/20" role="alert">
    <AlertTriangle className="mx-auto text-rose-500" size={44} /><h3 className="mt-4 text-xl font-bold">Something went wrong</h3>
    <p className="mt-2 text-sm text-slate-600 dark:text-emerald-100/70">{message}</p>
    {onRetry && <button onClick={onRetry} className="btn-primary mt-6">Try again</button>}</div>;
}
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-[80] flex items-end justify-center bg-nest-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
    <div className="fade-up max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-[#0a2e1e] sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
      <div className="mb-5 flex items-start justify-between gap-4"><h3 className="text-2xl font-black">{title}</h3>
        <button onClick={onClose} aria-label="Close dialog" className="rounded-full bg-slate-100 p-2 transition hover:rotate-90 dark:bg-white/10"><X size={18} /></button></div>
      {children}
    </div></div>;
}
export function StatCard({ icon, label, value, hint }: { icon: ReactNode; label: string; value: ReactNode; hint?: string }) {
  return <Tilt><div className="card h-full p-5"><div className="lift">
    <div className="flex items-center justify-between"><span className="rounded-2xl bg-gradient-to-br from-nest-700 to-nest-400 p-2.5 text-white shadow-lg shadow-emerald-900/25">{icon}</span>{hint && <span className="text-xs font-semibold text-slate-500 dark:text-emerald-100/60">{hint}</span>}</div>
    <p className="mt-4 text-3xl font-black">{value}</p><p className="mt-1 text-sm font-medium text-slate-600 dark:text-emerald-100/70">{label}</p>
  </div></div></Tilt>;
}
