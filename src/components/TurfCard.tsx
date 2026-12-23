"use client";
import Link from "next/link";
import { ArrowRight, Eye, MapPin, Star, Trophy } from "lucide-react";
import { money, titleCase, turfBookings, turfId, turfPath, turfImage, turfPrice, turfRating, type Turf } from "@/lib/types";
import { Tilt } from "./ui";

/** Ticket-style turf card: photo cut with an SVG wave mask, pitch-line
 *  artwork drawn over the photo, and a perforated price stub. */
export function TurfCard({ turf, onQuickView }: { turf: Turf; onQuickView?: (t: Turf) => void }) {
  const id = turfId(turf);
  const facilities = (turf.facilities || []).slice(0, 3);
  return <Tilt className="h-full"><article className="card depth-card shine turf-card-3d group relative h-full overflow-hidden">
    <div className="turf-photo relative h-56 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={turfImage(turf)} alt={turf.title} loading="lazy" className="h-full w-full object-cover transition duration-[900ms] ease-out group-hover:scale-110 group-hover:rotate-[.4deg]" />
      <svg viewBox="0 0 400 208" preserveAspectRatio="none" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition duration-500 group-hover:opacity-70">
        <g fill="none" stroke="white" strokeWidth="2">
          <rect x="14" y="14" width="372" height="180" rx="6" /><line x1="200" y1="14" x2="200" y2="194" />
          <circle cx="200" cy="104" r="34" /><rect x="14" y="64" width="52" height="80" /><rect x="334" y="64" width="52" height="80" />
        </g>
      </svg>
      <div className="absolute inset-0 bg-gradient-to-t from-nest-950/75 via-transparent to-transparent" />
      <span className="chip absolute left-4 top-4 !border-white/70 !bg-white/92 backdrop-blur">{titleCase(turf.sport || turf.category || "Turf")}</span>
      {(turf.isFeatured || turf.is_featured) && <span className="badge absolute right-4 top-4 rotate-3 bg-gradient-to-r from-nest-200 to-lime-300 px-3 py-1 text-nest-900 shadow-[0_16px_34px_-16px_rgba(183,243,74,.9)] transition group-hover:rotate-0 group-hover:scale-105"><Trophy size={12} className="mr-1" /> Featured</span>}
      <div className="lift absolute bottom-6 left-4 right-4 flex items-end justify-between text-white">
        <span className="inline-flex items-center gap-1 text-sm font-semibold"><MapPin size={15} /> {turf.area || turf.location || "Dhaka"}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-sm font-bold backdrop-blur"><Star size={14} className="fill-amber-400 text-amber-400" /> {turfRating(turf).toFixed(1)}</span>
      </div>
    </div>
    <div className="relative p-6 pt-3">
      <h3 className="break-words text-xl font-black leading-snug tracking-tight">{turf.title || turf.name}</h3>
      <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate-600 dark:text-emerald-100/70">{turf.description || "Playing surface with floodlights and player facilities."}</p>
      {facilities.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{facilities.map((f) => <span key={f} className="chip !px-2.5 !py-0.5 !text-[11px]">{f}</span>)}</div>}
      <p className="mt-3 text-xs font-semibold text-slate-500 dark:text-emerald-100/60">{turfBookings(turf).toLocaleString()} bookings · {titleCase(turf.surfaceType || turf.surface_type || "Artificial grass")}</p>
      <div className="ticket-stub mt-4 flex items-center justify-between gap-3 pt-4">
        <p><span className="bg-gradient-to-r from-nest-700 to-nest-400 bg-clip-text text-[1.7rem] font-black tracking-tight text-transparent dark:from-nest-200 dark:to-lime-300">{money(turfPrice(turf))}</span><span className="text-sm text-slate-500"> /hour</span></p>
        <div className="flex gap-2">
          {onQuickView && <button onClick={() => onQuickView(turf)} aria-label={`Quick view ${turf.title}`} className="rounded-full border border-emerald-900/15 p-3 transition hover:border-nest-400 dark:border-white/15"><Eye size={17} /></button>}
          <Link href={turfPath(turf)} className="btn-primary !px-5 !py-2.5 text-sm">Book <ArrowRight size={16} /></Link>
        </div>
      </div>
    </div>
  </article></Tilt>;
}
