"use client";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, MapPin, RotateCcw, Search, ShieldCheck, SlidersHorizontal, Sparkles, Star, Trophy } from "lucide-react";
import { apiGet, asList, paginationOf } from "@/lib/api";
import { CATEGORIES } from "@/lib/data";
import { money, titleCase, turfImage, turfPrice, turfRating, type Turf, turfPath } from "@/lib/types";
import { TurfCard } from "@/components/TurfCard";
import { PageHero } from "@/components/StaticPage";
import { EmptyState, ErrorState, Modal, SkeletonCards, Stars } from "@/components/ui";

const PAGE_SIZE = 9;
function TurfsInner() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [sport, setSport] = useState(params.get("sport") || "");
  const [area, setArea] = useState(""); const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("popular"); const [page, setPage] = useState(1);
  const [turfs, setTurfs] = useState<Turf[]>([]); const [totalPages, setTotalPages] = useState(1); const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [quick, setQuick] = useState<Turf | null>(null);

  const query = useMemo(() => {
    const q = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), sort });
    if (search.trim()) q.set("search", search.trim());
    if (sport) q.set("sport", sport);
    if (area.trim()) q.set("area", area.trim());
    if (maxPrice) q.set("maxPrice", maxPrice);
    return q.toString();
  }, [search, sport, area, maxPrice, sort, page]);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      // Server-side search / filter / sort / pagination — the API does the work.
      const r = await apiGet(`/turfs?${query}`);
      const list = asList<Turf>(r.data); const p = paginationOf(r.raw, list.length);
      setTurfs(list); setTotalPages(Math.max(1, p.totalPages)); setTotal(p.total);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load turfs. Is the API running?"); }
    finally { setLoading(false); }
  }, [query]);
  // Debounce typing so we don't hammer the API on every keystroke.
  useEffect(() => { const id = setTimeout(load, 350); return () => clearTimeout(id); }, [load]);
  const reset = () => { setSearch(""); setSport(""); setArea(""); setMaxPrice(""); setSort("popular"); setPage(1); };

  return <>
    <PageHero eyebrow="All turfs & courts" title={<>Find your <span className="grad-text">home ground</span></>} sub="Server-side search, filters, sorting and pagination — live availability on every listing." />
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="filter-bar-3d glass gradient-frame sticky top-20 z-30 rounded-[2rem] p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]">
          <label className="relative"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name or keyword…" className="input !pl-11" aria-label="Search turfs" /></label>
          <select value={sport} onChange={(e) => { setSport(e.target.value); setPage(1); }} className="input" aria-label="Sport">
            <option value="">All sports</option>{CATEGORIES.map((c) => <option key={c.sport} value={c.sport}>{c.name}</option>)}</select>
          <input value={area} onChange={(e) => { setArea(e.target.value); setPage(1); }} placeholder="Area (e.g. Mirpur)" className="input" aria-label="Area" />
          <input value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value.replace(/[^0-9]/g, "")); setPage(1); }} placeholder="Max ৳/hour" inputMode="numeric" className="input" aria-label="Maximum price per hour" />
          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="input" aria-label="Sort by">
            <option value="popular">Most booked</option><option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option><option value="rating">Highest rated</option><option value="newest">Newest first</option></select>
          <button onClick={reset} className="btn-ghost !px-4" aria-label="Reset filters"><RotateCcw size={16} /> Reset</button>
        </div>
      </div>
      <p className="mt-7 flex w-fit items-center gap-2 rounded-full border border-emerald-900/10 bg-white/75 px-5 py-2.5 text-sm font-black text-slate-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-emerald-100/80"><SlidersHorizontal size={15} />
        {loading ? "Searching the nest…" : `${total} turf${total === 1 ? "" : "s"} found · page ${page} of ${totalPages}`}</p>
      <div className="mt-6">
        {loading ? <SkeletonCards count={6} />
          : error ? <ErrorState message={error} onRetry={load} />
          : turfs.length === 0 ? <EmptyState title="No turfs match those filters" sub="Try a different sport, area or a higher max price." action={<button onClick={reset} className="btn-primary">Clear filters</button>} />
          : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{turfs.map((t) => <TurfCard key={t.id || t._id} turf={t} onQuickView={setQuick} />)}</div>}
      </div>
      {!loading && !error && totalPages > 1 && <nav className="pagination-3d glass mx-auto mt-12 flex w-fit items-center justify-center gap-2 rounded-full p-2" aria-label="Pagination">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-ghost !px-4 !py-2.5 disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={16} /></button>
        {Array.from({ length: totalPages }).map((_, i) => (
          <button key={i} onClick={() => setPage(i + 1)} aria-current={page === i + 1 ? "page" : undefined}
            className={page === i + 1 ? "btn-primary !px-4 !py-2.5" : "btn-ghost !px-4 !py-2.5"}>{i + 1}</button>))}
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="btn-ghost !px-4 !py-2.5 disabled:opacity-40" aria-label="Next page"><ChevronRight size={16} /></button>
      </nav>}
    </section>
    <Modal open={!!quick} onClose={() => setQuick(null)} title={quick?.title || "Turf"} eyebrow="Ground quick-view" icon={<Trophy size={22} />}
      subtitle={quick ? `${titleCase(quick.sport || "Turf")} · ${quick.area || quick.location || "Dhaka"} — live slots, server-verified payment, no double booking.` : undefined}>
      {quick && <div>
        <div className="relative overflow-hidden rounded-[2rem] shadow-[0_34px_70px_-34px_rgba(6,40,26,.8)] ring-1 ring-nest-200/60 dark:ring-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={turfImage(quick)} alt={quick.title} className="kenburns h-64 w-full object-cover sm:h-80" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-nest-950/85 via-nest-950/15 to-transparent" />
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-nest-950/55 px-3.5 py-1.5 text-xs font-black text-nest-100 shadow-lg backdrop-blur-md"><BadgeCheck size={13} className="text-nest-300" /> Admin-approved ground</span>
          <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-xs font-black text-nest-900 shadow-lg backdrop-blur-md"><Star size={13} className="fill-amber-400 text-amber-400" /> {turfRating(quick).toFixed(1)}</span>
          <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-nest-300 px-3.5 py-1.5 text-xs font-black text-nest-950 shadow-lg"><Sparkles size={12} /> {titleCase(quick.sport || "Turf")}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/16 px-3.5 py-1.5 text-xs font-black text-white shadow-lg ring-1 ring-white/30 backdrop-blur-md"><MapPin size={12} /> {quick.area || quick.location || "Dhaka"}</span>
            </div>
            <Stars value={turfRating(quick)} />
          </div>
        </div>
        <p className="mt-5 leading-relaxed text-slate-600 dark:text-emerald-100/78">{quick.description || "Playing surface with floodlights and player facilities."}</p>
        {!!quick.facilities?.length && <div className="modal-field-panel mt-5 rounded-[1.6rem] p-4">
          <p className="text-[11px] font-black uppercase tracking-[.22em] text-nest-700 dark:text-nest-200">Facilities</p>
          <div className="mt-3 flex flex-wrap gap-2">{quick.facilities.map((f) => <span key={f} className="badge !px-3 !py-1.5 !text-xs bg-nest-100 text-nest-800 ring-1 ring-nest-300/50 dark:bg-white/10 dark:text-nest-200">{f}</span>)}</div>
        </div>}
        <div className="modal-perforation mt-6" aria-hidden="true" />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <p><span className="block text-[10px] font-black uppercase tracking-[.24em] text-slate-500 dark:text-emerald-100/55">Per hour</span>
            <span className="text-4xl font-black tracking-[-.03em] text-nest-700 dark:text-nest-200">{money(turfPrice(quick))}</span></p>
          <p className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-emerald-100/65"><ShieldCheck size={15} className="text-nest-600 dark:text-nest-300" /> 15-min slot hold while you pay</p>
        </div>
        <Link href={turfPath(quick)} className="btn-primary mt-6 w-full !py-4 text-base">View slots & book <ArrowRight size={17} /></Link>
      </div>}
    </Modal>
  </>;
}
export default function TurfsPage() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-20 sm:px-6"><SkeletonCards count={6} /></div>}><TurfsInner /></Suspense>;
}
