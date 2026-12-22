import Image from "next/image";
import { Loader2 } from "lucide-react";
export default function Loading() {
  return <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4" aria-busy="true">
    <span className="floaty flex items-center gap-4">
      <span className="overflow-hidden rounded-3xl bg-white px-3 py-2 shadow-xl ring-1 ring-emerald-900/10"><Image src="/turfnest-logo.webp" alt="TurfNest" width={1000} height={652} priority className="h-24 w-auto object-contain" /></span>
      <span className="text-left leading-none"><span className="block text-5xl font-black tracking-[-.045em]"><span className="text-[#062d4d] dark:text-white">Turf</span><span className="grad-text">Nest</span></span><span className="mt-2 block text-[10px] font-black uppercase tracking-[.34em] text-nest-700 dark:text-nest-200">Book · Play · Repeat</span></span>
    </span>
    <p className="flex items-center gap-2 font-semibold text-nest-700 dark:text-nest-200"><Loader2 className="animate-spin" size={18} /> Preparing your nest…</p>
  </div>;
}
