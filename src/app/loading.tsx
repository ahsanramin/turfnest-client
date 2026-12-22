import Image from "next/image";
import { Loader2 } from "lucide-react";
export default function Loading() {
  return <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4" aria-busy="true">
    <span className="floaty overflow-hidden rounded-3xl bg-white px-3 py-2 shadow-xl ring-1 ring-emerald-900/10"><Image src="/turfnest-logo.webp" alt="TurfNest" width={1000} height={652} priority className="h-24 w-auto object-contain" /></span>
    <p className="flex items-center gap-2 font-semibold text-nest-700 dark:text-nest-200"><Loader2 className="animate-spin" size={18} /> Preparing your nest…</p>
  </div>;
}
