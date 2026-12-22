import { Loader2, Trophy } from "lucide-react";
export default function Loading() {
  return <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4" aria-busy="true">
    <span className="grad-bg floaty grid h-16 w-16 place-items-center rounded-3xl text-nest-200 shadow-xl"><Trophy size={30} /></span>
    <p className="flex items-center gap-2 font-semibold text-nest-700 dark:text-nest-200"><Loader2 className="animate-spin" size={18} /> Preparing your nest…</p>
  </div>;
}
