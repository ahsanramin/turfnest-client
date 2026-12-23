"use client";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent as ReactMouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, BadgeCheck, CalendarCheck2, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, CreditCard, Crown, Mail, MapPin, Phone, Quote, Search, ShieldCheck, Sparkles, Star, Trophy, UserRound, Users, Zap } from "lucide-react";
import { apiGet, asList } from "@/lib/api";
import { ADMIN_INFO, ARTICLES, CATEGORIES, FAQS, HERO_SLIDES, TRUST_IMAGE } from "@/lib/data";
import { turfBookings, type HomeReview, type PublicStats, type Turf } from "@/lib/types";
import { TurfCard } from "@/components/TurfCard";
import { EmptyState, SectionHead, Stars, Tilt } from "@/components/ui";

const wrap = "mx-auto max-w-7xl px-4 sm:px-6";
/** Turfs seeded from the server render (ISR) so first paint already shows
 *  real listings; `initial === null` means the server fetch failed, so we
 *  show skeletons until the client fetch answers — never an empty-state
 *  flash. The empty state appears only when the API truly returns 0. */
function useTurfs(query: string, initial: Turf[] | null) {
  const [turfs, setTurfs] = useState<Turf[]>(initial ?? []);
  const [loading, setLoading] = useState(initial === null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { let live = true;
    apiGet(`/turfs?${query}`)
      .then((r) => { if (live) { setTurfs(asList<Turf>(r.data)); setFailed(false); } })
      .catch(() => { if (live && initial === null) setFailed(true); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);
  return { turfs, loading, failed };
}
function TurfSkeletons() {
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading turfs">
    {[1, 2, 3].map((i) => <div key={i} className="skeleton h-80 rounded-[2rem]" />)}</div>;
}
function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(value);
  useEffect(() => { if (!value) { setN(0); return; } const t0 = performance.now();
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1200); setN(Math.round(value * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); };
    const id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id); }, [value]);
  return <>{n.toLocaleString()}</>;
}
export interface HomeInitialData {
  featured: Turf[] | null;
  popular: Turf[] | null;
  stats: PublicStats | null;
  reviews: HomeReview[] | null;
}
export default function HomeClient({ initial }: { initial: HomeInitialData }) {
  const router = useRouter();
  const [slide, setSlide] = useState(0); const [paused, setPaused] = useState(false);
  const [search, setSearch] = useState(""); const [sport, setSport] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const heroParallax = (e: ReactMouseEvent) => { const el = heroRef.current; if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; const r = el.getBoundingClientRect(); el.style.setProperty("--mx", String((e.clientX - r.left) / r.width - .5)); el.style.setProperty("--my", String((e.clientY - r.top) / r.height - .5)); };
  const featuredState = useTurfs("featured=true&limit=6", initial.featured);
  const featured = featuredState.turfs;
  const [stats, setStats] = useState<PublicStats | null>(initial.stats);
  const [reviews, setReviews] = useState<HomeReview[]>(initial.reviews ?? []);
  const [reviewsLoading, setReviewsLoading] = useState(initial.reviews === null);
  useEffect(() => { apiGet("/stats/public").then((r) => setStats(r.data as PublicStats)).catch(() => {});
    apiGet("/reviews?limit=6").then((r) => setReviews(asList<HomeReview>(r.data))).catch(() => {}).finally(() => setReviewsLoading(false)); }, []);
  const popularState = useTurfs("sort=popular&limit=12", initial.popular);
  const popular = popularState.turfs;
  const featuredIds = new Set(featured.map((t) => t.id || t._id));
  const topBooked = popular.filter((t) => !featuredIds.has(t.id || t._id));
  useEffect(() => { if (paused) return; const id = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5000); return () => clearInterval(id); }, [paused]);
  const goSearch = (e: FormEvent) => { e.preventDefault(); const q = new URLSearchParams(); if (search) q.set("search", search); if (sport) q.set("sport", sport); router.push(`/turfs${q.toString() ? `?${q}` : ""}`); };
  useEffect(() => { const els = document.querySelectorAll(".home-reveal"); if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; } const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 }); els.forEach((e) => io.observe(e)); return () => io.disconnect(); }, []);
  const contact = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); const subject = encodeURIComponent(`TurfNest message from ${String(fd.get("name") || "")}`); const body = encodeURIComponent(`${String(fd.get("message") || "")}\n\nFrom: ${String(fd.get("email") || "")}`); window.location.href = `mailto:${ADMIN_INFO.email}?subject=${subject}&body=${body}`; };

  return <>
    {/* ---------- HERO SLIDER ---------- */}
    <section ref={heroRef} onMouseMove={heroParallax} className="hero-3d relative overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => { setPaused(false); heroRef.current?.style.setProperty("--mx","0"); heroRef.current?.style.setProperty("--my","0"); }} aria-label="Featured turf showcase">
      <div className="relative h-[86vh] min-h-[560px]">
        {HERO_SLIDES.map((s, i) => <div key={s.src} className={`absolute inset-0 transition-opacity duration-1000 ${i === slide ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={i !== slide}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.src} alt="" className={`hero-bg-3d h-full w-full object-cover ${i === slide ? "kenburns" : ""}`} />
          <div className="absolute inset-0 bg-gradient-to-t from-nest-950 via-nest-950/45 to-nest-950/10" />
        </div>)}
        <div className="orb -left-24 top-24 h-72 w-72 bg-nest-300/40" /><div className="orb -right-16 bottom-24 h-80 w-80 bg-lime-300/30" />
        <div aria-hidden className="hero-pitch-floor" /><div aria-hidden className="hero-ring left-[6%] top-[16%] hidden h-56 w-56 lg:block" /><div aria-hidden className="hero-ring right-[5%] top-[10%] hidden h-72 w-72 lg:block" />
        <div aria-hidden className="hero-float-card glass floaty absolute left-[5%] top-[30%] z-10 hidden rounded-3xl px-5 py-4 text-white xl:block"><p className="flex items-center gap-2 text-sm font-black"><ShieldCheck size={17} className="text-nest-200" /> Server-verified</p><p className="mt-1 text-xs text-emerald-50/85">Payment checked before confirm</p></div>
        <div aria-hidden className="hero-float-card-r glass floaty absolute right-[5%] top-[38%] z-10 hidden rounded-3xl px-5 py-4 text-white xl:block" style={{animationDelay:"1.4s"}}><p className="flex items-center gap-2 text-sm font-black"><Clock3 size={17} className="text-nest-200" /> 15-min slot hold</p><p className="mt-1 text-xs text-emerald-50/85">Your hour stays yours</p></div>
        <div className={`${wrap} hero-content-3d relative z-10 flex h-full flex-col items-center justify-center text-center text-white`}>
          <span className="glass fade-up inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-nest-100"><Sparkles size={15} className="text-nest-200" /> Turf booking across Bangladesh</span>
          <h1 className="hero-title-3d fade-up mt-6 max-w-4xl text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl" style={{ animationDelay: ".08s" }}>
            {HERO_SLIDES[slide].title.split(" ").slice(0, -1).join(" ")} <span className="grad-text">{HERO_SLIDES[slide].title.split(" ").slice(-1)}</span>
          </h1>
          <p className="fade-up mt-5 max-w-2xl text-lg text-emerald-50/90" style={{ animationDelay: ".16s" }}>{HERO_SLIDES[slide].sub}</p>
          <form onSubmit={goSearch} className="glass hero-search-3d fade-up mt-9 flex w-full max-w-2xl flex-col gap-2 rounded-3xl p-2 sm:flex-row sm:rounded-full" style={{ animationDelay: ".24s" }}>
            <label className="flex flex-1 items-center gap-2 px-4"><Search size={18} className="shrink-0 text-nest-700 dark:text-nest-200" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search turf, area or sport…" className="w-full bg-transparent py-2.5 text-slate-900 outline-none placeholder:text-slate-500 dark:text-white dark:placeholder:text-emerald-100/60" aria-label="Search turfs" /></label>
            <select value={sport} onChange={(e) => setSport(e.target.value)} aria-label="Sport" className="rounded-full bg-white/80 px-4 py-2.5 font-semibold text-slate-800 outline-none dark:bg-white/10 dark:text-white">
              <option value="">All sports</option>{CATEGORIES.map((c) => <option key={c.sport} value={c.sport} className="text-slate-900">{c.name}</option>)}
            </select>
            <button className="btn-primary">Find my turf</button>
          </form>
          <div className="mt-8 flex items-center gap-4 text-sm font-semibold text-emerald-50/90">
            <span className="inline-flex items-center gap-1.5"><Star size={15} className="fill-amber-400 text-amber-400" /> Real owner listings</span>
            <span className="hidden items-center gap-1.5 sm:inline-flex"><ShieldCheck size={15} className="text-nest-200" /> No double bookings</span>
            <span className="hidden items-center gap-1.5 md:inline-flex"><Zap size={15} className="text-nest-200" /> Book in 60 seconds</span>
          </div>
        </div>
        <button aria-label="Previous slide" onClick={() => setSlide((slide - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)} className="glass absolute left-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full p-3 text-white sm:block"><ChevronLeft /></button>
        <button aria-label="Next slide" onClick={() => setSlide((slide + 1) % HERO_SLIDES.length)} className="glass absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full p-3 text-white sm:block"><ChevronRight /></button>
        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">{HERO_SLIDES.map((s, i) => (
          <button key={s.src} aria-label={`Go to slide ${i + 1}`} onClick={() => setSlide(i)} className={`h-2 rounded-full transition-all ${i === slide ? "w-9 bg-nest-200" : "w-2 bg-white/50"}`} />))}</div>
      </div>
    </section>

    <div aria-hidden className="home-marquee"><div className="marquee-track">{[0,1].map((k) => <div key={k} className="flex shrink-0 items-center">{CATEGORIES.map((c) => <span key={c.sport} className="home-marquee-item">{c.name}<span className="home-marquee-dot" /></span>)}<span className="home-marquee-item">Server-verified payment<span className="home-marquee-dot" /></span><span className="home-marquee-item">15-min slot hold<span className="home-marquee-dot" /></span></div>)}</div></div>

    {/* ---------- FEATURED ---------- */}
    <section className="premium-section home-section home-reveal relative overflow-hidden py-24 sm:py-28"><div className={wrap}>
      <SectionHead eyebrow="Featured turfs" title={<>Grounds you can <span className="grad-text">book today</span></>} sub="Every listing is checked by an admin before it appears here. Prices and free slots are shown up front." />
      {featuredState.loading ? <TurfSkeletons /> : featured.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{featured.slice(0, 6).map((t) => <TurfCard key={t.id || t._id} turf={t} />)}</div> : featuredState.failed ? <EmptyState title="Could not load turfs" sub="The listings service did not answer. Please refresh in a moment." /> : <EmptyState title="No turfs listed yet" sub="No approved grounds are available right now. Turf owners can register and add the first real listing." action={<Link href="/register" className="btn-primary">List your turf</Link>} />}
      <div className="mt-12 text-center"><Link href="/turfs" className="btn-primary">View all turfs <ArrowRight size={16} /></Link></div>
    </div></section>

    {/* ---------- CATEGORIES ---------- */}
    <section className="premium-band home-section home-reveal py-24 sm:py-28"><div className={`${wrap} relative`}>
      <SectionHead eyebrow="Sports" title={<>Pick your <span className="grad-text">sport</span></>} sub="Football under floodlights, rooftop box cricket, indoor futsal — choose a sport to see grounds near you." />
      <div className="grid auto-rows-[13.5rem] gap-5 sm:grid-cols-2 lg:grid-cols-4">{CATEGORIES.map((c, i) => (
        <Tilt key={c.sport} className={i === 0 || i === 5 ? "sm:col-span-2" : ""}><Link href={`/turfs?sport=${c.sport}`} className="category-card shine group relative block h-full min-h-[13.5rem] overflow-hidden rounded-[2rem] shadow-[0_30px_70px_-38px_rgba(6,40,26,.8)] ring-1 ring-white/25">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.src} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
          <span className="absolute inset-0 bg-gradient-to-t from-nest-950/92 via-nest-950/28 to-transparent" />
          <span className="absolute right-5 top-5 rounded-full bg-white/14 px-3 py-1 text-xs font-black tracking-[.18em] text-white backdrop-blur">0{i + 1}</span>
          <span className="lift absolute bottom-5 left-5 right-5 text-white"><span className="text-3xl font-black tracking-tight">{c.name}</span>
            <span className="mt-1.5 flex items-center justify-between gap-3 text-sm font-medium text-emerald-50/88">{c.desc}<span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-nest-200 text-nest-900 shadow-xl transition group-hover:translate-x-1.5"><ArrowRight size={17} /></span></span></span>
        </Link></Tilt>))}
      </div></div>
    </section>


    {/* ---------- HOW IT WORKS + TRUST ---------- */}
    <section className="grad-bg pitch-lines home-section home-dark home-reveal relative overflow-hidden py-24 text-white sm:py-28">
      <div className="orb -top-20 right-0 h-80 w-80 bg-nest-200/25" />
      <div className={`${wrap} relative`}>
        <SectionHead eyebrow="How it works" title="Booking in three steps" sub="No phone calls and no notebook. You see the free slots, pay, and the slot is yours." />
        <div className="grid gap-6 md:grid-cols-3">
          {[[Search, "Find your turf", "Search by sport, area and price. Listings show photos, facilities and the hourly rate."],
            [CalendarCheck2, "Pick a real slot", "The slot grid shows what is still free. The server blocks a second booking on the same slot."],
            [CreditCard, "Pay & play", "Pay with Stripe. Our server checks the payment before confirming your booking."]].map(([Icon, t, d], i) => {
            const I = Icon as typeof Search;
            return <Tilt key={t as string} className="h-full"><div className="glass shine relative h-full overflow-hidden rounded-[2.2rem] p-8 !border-white/16 !bg-white/10">
              <span className="ghost-number -right-2 -top-4">0{i + 1}</span>
              <div className="lift relative"><span className="inline-grid h-16 w-16 place-items-center rounded-[1.4rem] bg-gradient-to-br from-nest-200 to-lime-300 text-nest-900 shadow-[0_22px_42px_-20px_rgba(183,243,74,.9)]"><I size={28} /></span>
              <p className="mt-5 text-sm font-black uppercase tracking-widest text-nest-200">Step {i + 1}</p>
              <h3 className="mt-1 text-2xl font-black">{t as string}</h3><p className="mt-2 text-emerald-50/85">{d as string}</p></div></div></Tilt>;
          })}
        </div>
        <div className="mt-12 grid gap-4 text-center sm:grid-cols-2 lg:grid-cols-4">
          {[[ShieldCheck, "Server-verified payments"], [BadgeCheck, "Admin-approved turfs"], [Clock3, "15-min slot hold"], [Users, "Player, owner & admin dashboards"]].map(([Icon, t]) => {
            const I = Icon as typeof Search;
            return <div key={t as string} className="flex items-center justify-center gap-2.5 rounded-full border border-white/14 bg-white/10 px-5 py-4 font-bold shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white/15"><I size={19} className="text-nest-200" />{t as string}</div>;
          })}
        </div>
      </div>
    </section>

    {/* ---------- TOP BOOKED ---------- */}
    <section className="premium-section home-section home-reveal overflow-hidden py-24 sm:py-28"><div className={wrap}>
      <SectionHead eyebrow="Top experts" title={<>Grounds our experts <span className="grad-text">rate highest</span></>} sub="Approved grounds ranked by real bookings and player ratings." />
      {popularState.loading ? <TurfSkeletons /> : topBooked.length ? <div className="grid items-start gap-7 pt-4 md:grid-cols-3">{[...topBooked].sort((a, b) => turfBookings(b) - turfBookings(a)).slice(0, 3).map((t, i) => (
        <div key={t.id || t._id} className={`relative ${i === 0 ? "md:-mt-4 md:scale-[1.025]" : ""}`}>
          <span className={`absolute -left-3 -top-5 z-20 grid h-16 w-16 rotate-[-6deg] place-items-center rounded-[1.4rem] text-xl font-black shadow-2xl ring-4 ring-white/80 dark:ring-nest-950 ${i === 0 ? "bg-gradient-to-br from-amber-200 via-amber-400 to-orange-500 text-amber-950" : "grad-bg text-nest-200"}`}>#{i + 1}</span>
          <TurfCard turf={t} />
        </div>))}
      </div> : <EmptyState title="No expert picks yet" sub="Top grounds will appear here after real players book approved turfs." />}
    </div></section>



    {/* ---------- WHY CLIENTS TRUST US ---------- */}
    <section className="premium-band home-section home-reveal py-24 sm:py-28"><div className={`${wrap} relative grid items-center gap-12 lg:grid-cols-2`}>
      <Tilt><div className="gradient-frame"><div className="shine relative overflow-hidden rounded-[2.4rem] shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={TRUST_IMAGE} alt="Young players training on a turf" loading="lazy" className="h-[420px] w-full object-cover" />
        <span className="absolute inset-0 bg-gradient-to-t from-nest-950/70 via-transparent to-transparent" />
        <span className="glass lift absolute bottom-5 left-5 right-5 rounded-[1.6rem] px-6 py-5 text-lg font-black text-nest-900 dark:text-white sm:right-auto">One slot. One booking. <span className="grad-text">Guaranteed by the server.</span></span>
      </div></div></Tilt>
      <div>
        <span className="chip">Why clients trust us</span>
        <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Built to end the <span className="grad-text">phone-call chaos</span></h2>
        <p className="mt-3 text-slate-600 dark:text-emerald-100/70">Players, owners and the admin all see the same live calendar — so nobody is promised the same hour twice.</p>
        <ul className="mt-7 space-y-4">
          {[[ShieldCheck, "Payments checked on the server", "A booking is confirmed only after Stripe payment is verified by our server — never by a screenshot."],
            [BadgeCheck, "Every turf approved by an admin", "Listings are reviewed before they go live, with real photos, facilities and hourly prices."],
            [Clock3, "15-minute slot hold", "Your slot is held while you pay, then released fairly if checkout is not completed."],
            [Users, "Three real dashboards", "Players track bookings, owners approve requests, and the admin manages users, turfs and payments."]].map(([Icon, t, d]) => {
            const I = Icon as typeof Search;
            return <li key={t as string} className="card shine flex gap-4 overflow-hidden p-6"><span className="grad-bg relative grid h-14 w-14 shrink-0 place-items-center rounded-[1.25rem] text-nest-200 shadow-xl"><I size={24} /></span>
              <span><strong className="block">{t as string}</strong><span className="mt-0.5 block text-sm text-slate-600 dark:text-emerald-100/70">{d as string}</span></span></li>;
          })}
        </ul>
      </div>
    </div></section>

    {/* ---------- IMPACT IN NUMBERS (real data) ---------- */}
    <section className="grad-bg pitch-lines home-section home-dark home-reveal relative overflow-hidden py-24 text-white sm:py-28">
      <div className="orb -left-16 top-0 h-72 w-72 bg-nest-200/25" /><div className="orb -right-10 bottom-0 h-72 w-72 bg-lime-300/20" />
      <div className={`${wrap} relative`}>
        <SectionHead eyebrow="Our impact in numbers" title="TurfNest, by the real numbers" sub="Live counts from the platform database — updated as players and owners join." />
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {[[stats?.totalTurfs ?? 0, "Approved turfs listed"], [stats?.areas.length ?? 0, "Areas covered"], [stats?.totalPlayers ?? 0, "Registered players"], [stats?.totalOwners ?? 0, "Turf owners"]].map(([v, l]) => (
            <Tilt key={l as string} className="h-full"><div className="glass shine relative h-full overflow-hidden rounded-[2.2rem] p-8 text-center !border-white/16 !bg-white/10"><div className="lift relative">
              <span className="mx-auto grid h-24 w-24 place-items-center rounded-full border border-nest-200/35 bg-nest-200/10 shadow-[inset_0_0_34px_rgba(183,243,74,.16),0_0_42px_rgba(183,243,74,.16)]">
                <span className="text-4xl font-black tracking-tight text-nest-200 sm:text-5xl"><CountUp value={v as number} /></span>
              </span>
              <p className="mt-5 text-sm font-black uppercase tracking-[.14em] text-emerald-50/88">{l as string}</p></div></div></Tilt>))}
        </div>
        <p className="mx-auto mt-9 w-fit rounded-full border border-white/14 bg-white/10 px-6 py-3 text-center text-sm font-bold text-emerald-50/90 backdrop-blur-xl">{stats ? `${stats.sports.length} sports · ${stats.totalBookings} bookings completed · ${stats.totalReviews} player reviews` : "Loading live platform counts…"}</p>
      </div>
    </section>

    {/* ---------- TESTIMONIALS (real reviews only) ---------- */}
    <section className="premium-section home-section home-reveal overflow-hidden py-24 sm:py-28"><div className={wrap}>
      <SectionHead eyebrow="Client testimonials" title={<>What players <span className="grad-text">actually say</span></>} sub="Reviews can only be written after a completed booking — nothing here is made up." />
      {reviewsLoading ? <div className="grid gap-6 md:grid-cols-3" aria-busy="true">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-44 rounded-[2rem]" />)}</div> : reviews.length ? <div className="columns-1 gap-6 md:columns-2 lg:columns-3">{reviews.map((r, i) => (
        <div key={r.id || r._id} className="mb-6 break-inside-avoid"><Tilt><figure className={`card shine relative overflow-hidden p-8 ${i % 3 === 1 ? "bg-gradient-to-br from-nest-900 to-nest-700 text-white" : ""}`}><div className="lift relative">
          <span className="mb-5 flex items-center justify-between"><span className="grad-bg grid h-12 w-12 place-items-center rounded-2xl text-nest-200 shadow-xl"><Quote size={22} /></span><Stars value={r.rating} /></span>
          <blockquote className="mt-3 leading-relaxed text-slate-700 dark:text-emerald-50/90">“{r.comment}”</blockquote>
          <figcaption className="mt-5 flex items-center gap-3">
            {r.playerImage ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.playerImage} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-nest-300" /> : <span className="grad-bg grid h-11 w-11 place-items-center rounded-full font-black text-nest-200">{r.playerName?.charAt(0) || "P"}</span>}
            <span><strong className="block text-sm">{r.playerName}</strong><span className="text-xs text-slate-500 dark:text-emerald-100/60">{r.turfName || "TurfNest player"}</span></span>
          </figcaption></div></figure></Tilt></div>))}
      </div> : <EmptyState title="No reviews yet" sub="The first testimonials will appear here after real players complete a booking and review their ground." action={<Link href="/turfs" className="btn-primary">Book a turf</Link>} />}
    </div></section>

    {/* ---------- LATEST TIPS & ARTICLES ---------- */}
    <section className="premium-band home-section home-reveal py-24 sm:py-28"><div className={`${wrap} relative`}>
      <SectionHead eyebrow="Latest tips & articles" title={<>Play smarter, <span className="grad-text">book smarter</span></>} sub="Short, practical guides for players and turf owners." />
      <div className="grid gap-6 md:grid-cols-3">{ARTICLES.map((a) => (
        <Tilt key={a.slug} className="h-full"><Link href={`/blog/${a.slug}`} className="card article-card shine group block h-full overflow-hidden">
          <span className="relative block h-56 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
            <span className="chip absolute left-4 top-4 !bg-white/90">{a.tag}</span></span>
          <span className="lift relative block p-7"><span className="text-xs font-bold uppercase tracking-widest text-nest-600 dark:text-nest-300">{a.read}</span>
            <strong className="mt-2 block text-xl font-black leading-snug">{a.title}</strong>
            <span className="mt-2 block text-sm text-slate-600 dark:text-emerald-100/70">{a.excerpt}</span>
            <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-nest-700 dark:text-nest-200">Read article <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span></span>
        </Link></Tilt>))}
      </div>
      <div className="mt-10 text-center"><Link href="/blog" className="btn-ghost">All articles <ArrowRight size={16} /></Link></div>
    </div></section>

    {/* ---------- CHOOSE YOUR PLAN ---------- */}
    <section className="premium-section home-section home-reveal overflow-hidden py-24 sm:py-28"><div className={wrap}>
      <SectionHead eyebrow="Choose your plan" title={<>Free for players, <span className="grad-text">clear for owners</span></>} sub="Players pay only the hourly price. Owners pay a one-time ৳100,000 publish fee per turf — after admin approval, the turf goes live." />
      <div className="grid items-stretch gap-6 lg:grid-cols-3">
        {[[UserRound, "Player", "Free", "For teams and friends booking a ground.", ["Browse every approved turf", "Live slot grid & 15-min hold", "Stripe sandbox checkout", "Booking history & reviews"], "Create player account", false],
          [Trophy, "Turf Owner", "৳100,000", "One-time publish fee per turf, then admin approval.", ["Pay fee, then admin publishes", "Booking requests dashboard", "90% of every paid booking", "Admin approval & support"], "List your turf", true],
          [Crown, "Club / Admin", "Talk to us", "For clubs managing many teams or grounds.", ["Everything in Owner", "Priority listing review", "Direct admin support", "Custom arrangements"], "Contact the admin", false]].map(([Icon, name, price, desc, feats, cta, hot]) => {
          const I = Icon as typeof Search;
          return <Tilt key={name as string} className="h-full"><div className={`shine relative h-full overflow-hidden rounded-[2.4rem] p-8 sm:p-9 ${hot ? "grad-bg plan-popular text-white shadow-[0_42px_90px_-42px_rgba(6,40,26,.9)] ring-1 ring-nest-200/40" : "card"}`}>
            {hot ? <span className="chip absolute right-6 top-6 !border-nest-200/50 !bg-nest-200 !px-4 !py-1.5 !text-nest-900 shadow-xl">Most popular</span> : null}
            <div className="lift"><span className={`grid h-14 w-14 place-items-center rounded-2xl shadow-lg ${hot ? "bg-nest-200 text-nest-900" : "grad-bg text-nest-200"}`}><I size={26} /></span>
            <h3 className="mt-5 text-2xl font-black">{name as string}</h3>
            <p className={`mt-1 text-sm ${hot ? "text-emerald-50/85" : "text-slate-600 dark:text-emerald-100/70"}`}>{desc as string}</p>
            <p className="mt-5 text-4xl font-black">{price as string}{price === "Free" ? <span className={`text-base font-semibold ${hot ? "text-emerald-50/80" : "text-slate-500"}`}> forever</span> : price === "৳100,000" ? <span className="text-base font-semibold text-emerald-50/80"> / turf</span> : null}</p>
            <ul className="mt-7 space-y-3.5 text-sm font-semibold">{(feats as string[]).map((f) => <li key={f} className="flex items-center gap-3"><span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${hot ? "bg-nest-200 text-nest-900" : "bg-nest-100 text-nest-700 dark:bg-nest-200/15 dark:text-nest-200"}`}><Check size={14} /></span>{f}</li>)}</ul>
            <Link href={name === "Club / Admin" ? "/contact" : "/register"} className={`${hot ? "btn-primary !bg-none !bg-nest-200 !text-nest-900" : "btn-ghost"} mt-8 w-full`}>{cta as string} <ArrowRight size={16} /></Link></div>
          </div></Tilt>;
        })}
      </div>
    </div></section>

    {/* ---------- FAQ ---------- */}
    <section className="premium-band home-section home-reveal py-24 sm:py-28"><div className={`${wrap} relative grid gap-12 lg:grid-cols-[.82fr_1.18fr]`}>
      <div className="lg:sticky lg:top-32 lg:self-start">
        <span className="chip !px-4 !py-1.5 uppercase tracking-[.18em]">FAQ</span>
        <h2 className="mt-5 text-4xl font-black leading-[1.04] tracking-[-.035em] sm:text-5xl">Common <span className="grad-text">questions</span></h2>
        <p className="mt-4 max-w-md leading-relaxed text-slate-600 dark:text-emerald-100/72">Everything players and owners usually ask before the first booking.</p>
        <Link href="/help" className="btn-ghost mt-7">Visit help centre <ArrowRight size={16} /></Link>
      </div>
      <div className="space-y-4">{FAQS.map((f, i) => (
        <div key={f.q} className={`card faq-card overflow-hidden ${openFaq === i ? "ring-2 ring-nest-400/50" : ""}`}>
          <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} aria-expanded={openFaq === i} className="relative flex w-full items-center gap-4 p-6 text-left font-black">
            <span className="grad-bg grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-sm text-nest-200 shadow-lg">0{i + 1}</span>
            <span className="flex-1">{f.q}</span>
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-nest-50 transition dark:bg-white/8 ${openFaq === i ? "rotate-180 bg-nest-200 text-nest-900" : ""}`}><ChevronDown size={18} /></span>
          </button>
          {openFaq === i && <p className="fade-up relative px-6 pb-6 pl-[5.5rem] text-sm leading-7 text-slate-600 dark:text-emerald-100/75">{f.a}</p>}
        </div>))}
      </div>
    </div></section>

    {/* ---------- MEET ADMIN ---------- */}
    <section className={`${wrap} premium-section home-section home-reveal py-24 sm:py-28`}>
      <div className="grad-bg pitch-lines premium-panel relative overflow-hidden rounded-[2.8rem] p-8 text-white sm:p-12 lg:p-14">
        <div className="orb -right-10 -top-16 h-64 w-64 bg-nest-200/30" />
        <div className="relative grid items-center gap-8 md:grid-cols-[auto_1fr_auto]">
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src="https://ahsans-labib-ramin-portfolio.vercel.app/banner.webp?v=4" alt={ADMIN_INFO.name} className="floaty h-44 w-36 rounded-[2.2rem] bg-white/14 object-contain p-2 shadow-2xl ring-1 ring-white/30 backdrop-blur" />
          <div><span className="chip !bg-white/15 !text-nest-100">Meet the admin</span>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">{ADMIN_INFO.name}</h2>
            <p className="font-semibold text-nest-200">{ADMIN_INFO.role}</p>
            <p className="mt-3 max-w-2xl text-emerald-50/90">{ADMIN_INFO.bio}</p></div>
          <div className="space-y-3 text-sm font-semibold">
            <a href={`mailto:${ADMIN_INFO.email}`} className="flex items-center gap-2.5 rounded-full bg-white/12 px-5 py-3 backdrop-blur transition hover:bg-white/20"><Mail size={16} className="text-nest-200" />{ADMIN_INFO.email}</a>
            <span className="flex items-center gap-2.5 rounded-full bg-white/12 px-5 py-3 backdrop-blur"><Phone size={16} className="text-nest-200" />{ADMIN_INFO.phone}</span>
          </div>
        </div>
      </div>
    </section>

    {/* ---------- CTA + CONTACT ---------- */}
    <section className={`${wrap} premium-section home-section home-reveal pb-8 pt-4`}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="gradient-frame"><div className="shine relative h-full overflow-hidden rounded-[2.4rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=1600&auto=format&fit=crop" alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-nest-950/90 via-nest-950/40 to-transparent" />
          <div className="relative flex h-full min-h-[460px] flex-col justify-end p-8 text-white sm:p-11">
            <Trophy className="text-nest-200" size={36} />
            <h2 className="mt-4 text-4xl font-black leading-tight">Find a free slot for your next match.</h2>
            <p className="mt-2 max-w-md text-emerald-50/90">Create a free account, pick a time, and pay online. Your booking is confirmed as soon as payment is checked.</p>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/turfs" className="btn-primary">Browse turfs <ArrowRight size={16} /></Link><Link href="/register" className="btn-ghost !border-white/30 !bg-white/10 !text-white">Create free account</Link></div>
          </div>
        </div></div>
        <div className="card shine overflow-hidden p-8 sm:p-10">
          <span className="chip">Contact us</span>
          <h2 className="mt-3 text-3xl font-black">Send us a message</h2>
          <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-emerald-100/70">
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> Dhaka, Bangladesh</span>
            <span className="inline-flex items-center gap-1.5"><Mail size={14} /> {ADMIN_INFO.email}</span>
            <span className="inline-flex items-center gap-1.5"><Phone size={14} /> {ADMIN_INFO.phone}</span></p>
          <form onSubmit={contact} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="c-name">Your name</label><input id="c-name" name="name" required className="input" placeholder="Full name" /></div>
            <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" name="email" type="email" required className="input" placeholder="you@example.com" /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" name="message" required rows={4} className="input" placeholder="How can we help?" /></div>
            <button className="btn-primary sm:col-span-2">Send message <ArrowRight size={16} /></button>
          </form>
        </div>
      </div>
    </section>
  </>;
}
