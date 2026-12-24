"use client";
import { useEffect, useId, useRef, useState, type ReactNode, type MouseEvent, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AlertTriangle, Inbox, Star, X } from "lucide-react";
import { titleCase } from "@/lib/types";

/** Pointer-tracked CSS 3D tilt. Transform-only; disabled for touch/reduced-motion via CSS. */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: MouseEvent) => {
    const el = ref.current; if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * 13}deg) rotateX(${-y * 13}deg) translateY(-7px) scale(1.015)`; el.style.setProperty("--gx", `${(x + .5) * 100}%`); el.style.setProperty("--gy", `${(y + .5) * 100}%`);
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
  unpublished: "bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-300",
  published: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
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
const MODAL_SIZES = { md: "max-w-xl", lg: "max-w-2xl", xl: "max-w-3xl" } as const;

/**
 * TurfNest premium modal — stadium header with logo + name, glass body.
 * Rendered through a portal into <body> so no transformed/filtered ancestor
 * (sticky booking panel, 3D cards, reveal animations) can become the
 * containing block for the fixed backdrop and push the panel off-centre
 * or above the viewport. Always centred in the viewport, capped to the
 * viewport height, with the body scrolling internally.
 * Accessible: Escape/backdrop close, focus trap, focus returns to the
 * opener, page scroll locked while open.
 */
export function Modal({ open, onClose, title, subtitle, eyebrow = "TurfNest", icon, size = "lg", children }: {
  open: boolean; onClose: () => void; title: string; subtitle?: string; eyebrow?: string;
  icon?: ReactNode; size?: keyof typeof MODAL_SIZES; children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId(); const subId = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    // Focus the close button only. Auto-focusing a field lower in a tall
    // panel makes the browser scroll the panel/page to reveal it, which
    // is what pushed the booking modal up under the navbar.
    const t = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.clearTimeout(t);
      opener?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const trapTab = (e: KeyboardEvent) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return createPortal(<div className="modal-backdrop fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto overscroll-contain p-3 sm:p-6"
    onClick={onClose}>
    <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={subtitle ? subId : undefined}
      onClick={(e) => e.stopPropagation()} onKeyDown={trapTab}
      className={`modal-panel relative m-auto flex max-h-[calc(100dvh-1.5rem)] w-full ${MODAL_SIZES[size]} shrink-0 flex-col overflow-hidden rounded-[2rem] bg-gradient-to-b from-white via-[#f4fbee] to-[#e9f6dc] shadow-[0_50px_120px_-30px_rgba(3,19,12,.85)] ring-1 ring-nest-200/70 dark:from-[#0a2e1e] dark:via-[#07251a] dark:to-[#04170f] dark:ring-nest-200/15 sm:max-h-[calc(100dvh-3rem)] sm:rounded-[2.4rem]`}>
      {/* lime hairline */}
      <span aria-hidden="true" className="absolute inset-x-10 top-0 z-20 h-1 rounded-b-full bg-gradient-to-r from-transparent via-nest-300 to-transparent" />

      {/* stadium header */}
      <div className="modal-header shrink-0 px-6 pb-5 pt-6 text-white sm:px-8 sm:pt-7">
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="relative block shrink-0 rounded-2xl bg-gradient-to-br from-lime-300 via-emerald-500 to-emerald-900 p-[2px] shadow-[0_16px_34px_-14px_rgba(0,0,0,.8)]">
              <span className="block overflow-hidden rounded-[.9rem] bg-white px-2 py-1">
                <Image src="/turfnest-logo.webp" alt="" width={1000} height={652} className="h-9 w-auto object-contain" />
              </span>
            </span>
            <span className="min-w-0 leading-none">
              <span className="block text-[10px] font-black uppercase tracking-[.3em] text-nest-200">{eyebrow}</span>
              <span className="mt-1.5 block truncate text-xl font-black tracking-[-.03em]">Turf<span className="bg-gradient-to-r from-nest-300 to-lime-300 bg-clip-text text-transparent">Nest</span>
                <span className="ml-2.5 hidden align-middle text-[8px] font-black uppercase tracking-[.28em] text-emerald-100/70 sm:inline">Book · Play · Repeat</span></span>
            </span>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="Close dialog"
            className="modal-close relative z-10 shrink-0 rounded-full border border-white/25 bg-white/10 p-2.5 text-white shadow-lg backdrop-blur-md hover:bg-nest-300 hover:text-nest-950">
            <X size={18} strokeWidth={2.6} /></button>
        </div>
        <div className="relative mt-5 flex items-end gap-4">
          {icon && <span aria-hidden="true" className="mb-1 hidden shrink-0 rounded-2xl border border-nest-200/30 bg-white/10 p-3 text-nest-200 shadow-inner backdrop-blur-md sm:block">{icon}</span>}
          <div className="min-w-0">
            <h3 id={titleId} className="break-words text-[1.55rem] font-black leading-[1.08] tracking-[-.03em] sm:text-3xl">{title}</h3>
            {subtitle && <p id={subId} className="mt-2 max-w-lg text-sm leading-relaxed text-emerald-50/80">{subtitle}</p>}
          </div>
        </div>
      </div>

      {/* body */}
      <div className="modal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-6">
        {children}
      </div>

      {/* footer hairline */}
      <div aria-hidden="true" className="shrink-0 px-6 pb-4 sm:px-8">
        <span className="block h-px bg-gradient-to-r from-transparent via-nest-400/50 to-transparent" />
        <p className="mt-3 text-center text-[10px] font-black uppercase tracking-[.26em] text-nest-800/45 dark:text-nest-200/40">TurfNest · Book · Play · Repeat</p>
      </div>
    </div></div>, document.body);
}
export function StatCard({ icon, label, value, hint }: { icon: ReactNode; label: string; value: ReactNode; hint?: string }) {
  return <Tilt className="h-full"><div className="card depth-card shine h-full overflow-hidden p-6"><div className="lift relative">
    <span className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-nest-300/25 blur-2xl" />
    <div className="relative flex items-center justify-between"><span className="grad-bg rounded-[1.25rem] p-3 text-nest-200 shadow-[0_18px_34px_-18px_rgba(11,81,50,.85)]">{icon}</span>{hint && <span className="chip">{hint}</span>}</div>
    <p className="relative mt-6 text-4xl font-black tracking-[-.04em]">{value}</p><p className="relative mt-1.5 text-sm font-bold text-slate-600 dark:text-emerald-100/70">{label}</p>
    <span className="relative mt-5 block h-1 w-16 rounded-full bg-gradient-to-r from-nest-500 to-lime-300" />
  </div></div></Tilt>;
}
