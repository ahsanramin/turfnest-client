"use client";
import Image from "next/image";
import { AlertTriangle, RotateCcw } from "lucide-react";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="premium-section mx-auto max-w-3xl px-4 py-24 text-center" role="alert">
    <div className="flex items-center justify-center gap-4">
      <Image src="/turfnest-logo.webp" alt="TurfNest" width={1000} height={652} className="gradient-frame h-28 w-auto bg-white object-contain px-3 py-2 shadow-2xl sm:h-32" />
      <span className="text-left leading-none"><span className="block text-5xl font-black tracking-[-.045em] sm:text-6xl"><span className="text-[#062d4d] dark:text-white">Turf</span><span className="grad-text">Nest</span></span><span className="mt-2 block text-[10px] font-black uppercase tracking-[.34em] text-nest-700 dark:text-nest-200">Book · Play · Repeat</span></span>
    </div>
    <AlertTriangle className="mx-auto mt-6 text-rose-500" size={48} />
    <h1 className="mt-6 text-3xl font-black">Something broke on the pitch</h1>
    <p className="mt-3 text-slate-600 dark:text-emerald-100/70">{error.message || "An unexpected error occurred."}</p>
    <button onClick={reset} className="btn-primary mt-8"><RotateCcw size={16} /> Try again</button>
  </section>;
}
