import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
export const metadata = { title: "Page not found" };
export default function NotFound() {
  return <section className="premium-section mx-auto max-w-3xl px-4 py-24 text-center">
    <div className="flex items-center justify-center gap-4">
      <Image src="/turfnest-logo.webp" alt="TurfNest" width={1000} height={652} className="gradient-frame h-28 w-auto bg-white object-contain px-3 py-2 shadow-2xl sm:h-32" />
      <span className="text-left leading-none"><span className="block text-5xl font-black tracking-[-.045em] sm:text-6xl"><span className="text-[#062d4d] dark:text-white">Turf</span><span className="grad-text">Nest</span></span><span className="mt-2 block text-[10px] font-black uppercase tracking-[.34em] text-nest-700 dark:text-nest-200">Book · Play · Repeat</span></span>
    </div>
    <Compass className="floaty mx-auto mt-6 text-nest-500" size={48} />
    <p className="grad-text mt-6 text-7xl font-black">404</p>
    <h1 className="mt-3 text-3xl font-black">This pitch doesn&apos;t exist</h1>
    <p className="mt-3 text-slate-600 dark:text-emerald-100/70">The page you&apos;re looking for may have moved, or the slot was never here.</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/" className="btn-primary">Back home</Link><Link href="/turfs" className="btn-ghost">Browse turfs <ArrowRight size={16} /></Link></div>
  </section>;
}
