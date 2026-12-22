"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, BadgeCheck, CalendarCheck2, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, CreditCard, Crown, Mail, MapPin, Phone, Quote, Search, ShieldCheck, Sparkles, Star, Trophy, UserRound, Users, Zap } from "lucide-react";
import { apiGet, asList } from "@/lib/api";
import { ADMIN_INFO, ARTICLES, CATEGORIES, FAQS, HERO_SLIDES, TRUST_IMAGE } from "@/lib/data";
import { turfBookings, type Turf } from "@/lib/types";
import { TurfCard } from "@/components/TurfCard";
import { EmptyState, SectionHead, Stars, Tilt } from "@/components/ui";

const wrap = "mx-auto max-w-7xl px-4 sm:px-6";
function useTurfs(query: string) {
  const [turfs, setTurfs] = useState<Turf[]>([]);
  useEffect(() => { let live = true;
    apiGet(`/turfs?${query}`).then((r) => { const list = asList<Turf>(r.data); if (live) setTurfs(list); }).catch(() => { if (live) setTurfs([]); });
    return () => { live = false; };
  }, [query]);
  return turfs;
}
type PublicStats = { totalTurfs: number; totalPlayers: number; totalOwners: number; totalBookings: number; totalReviews: number; areas: string[]; sports: string[] };
type Review = { id?: string; _id?: string; playerName: string; playerImage?: string; rating: number; comment: string; turfName?: string };
function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(0);
  useEffect(() => { if (!value) { setN(0); return; } const t0 = performance.now();
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1200); setN(Math.round(value * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); };
    const id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id); }, [value]);
  return <>{n.toLocaleString()}</>;
}
export default function HomePage() {
  const router = useRouter();
  const [slide, setSlide] = useState(0); const [paused, setPaused] = useState(false);
  const [search, setSearch] = useState(""); const [sport, setSport] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const featured = useTurfs("featured=true&limit=6");
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  useEffect(() => { apiGet("/stats/public").then((r) => setStats(r.data as PublicStats)).catch(() => setStats(null));
    apiGet("/reviews?limit=6").then((r) => setReviews(asList<Review>(r.data))).catch(() => setReviews([])); }, []);
  const popular = useTurfs("sort=popular&limit=12");
  const featuredIds = new Set(featured.map((t) => t.id || t._id));
  const topBooked = popular.filter((t) => !featuredIds.has(t.id || t._id));
  useEffect(() => { if (paused) return; const id = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5000); return () => clearInterval(id); }, [paused]);
  const goSearch = (e: FormEvent) => { e.preventDefault(); const q = new URLSearchParams(); if (search) q.set("search", search); if (sport) q.set("sport", sport); router.push(`/turfs${q.toString() ? `?${q}` : ""}`); };
  const contact = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); const subject = encodeURIComponent(`TurfNest message from ${String(fd.get("name") || "")}`); const body = encodeURIComponent(`${String(fd.get("message") || "")}\n\nFrom: ${String(fd.get("email") || "")}`); window.location.href = `mailto:${ADMIN_INFO.email}?subject=${subject}&body=${body}`; };

  return <>
    {/* ---------- HERO SLIDER ---------- */}
    <section className="relative overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-label="Featured turf showcase">
      <div className="relative h-[86vh] min-h-[560px]">
        {HERO_SLIDES.map((s, i) => <div key={s.src} className={`absolute inset-0 transition-opacity duration-1000 ${i === slide ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={i !== slide}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.src} alt="" className={`h-full w-full object-cover ${i === slide ? "kenburns" : ""}`} />
          <div className="absolute inset-0 bg-gradient-to-t from-nest-950 via-nest-950/45 to-nest-950/10" />
        </div>)}
        <div className="orb -left-24 top-24 h-72 w-72 bg-nest-300/40" /><div className="orb -right-16 bottom-24 h-80 w-80 bg-lime-300/30" />
        <div className={`${wrap} relative z-10 flex h-full flex-col items-center justify-center text-center text-white`}>
          <span className="glass fade-up inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-nest-100"><Sparkles size={15} className="text-nest-200" /> Turf booking across Bangladesh</span>
          <h1 className="fade-up mt-6 max-w-4xl text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl" style={{ animationDelay: ".08s" }}>
            {HERO_SLIDES[slide].title.split(" ").slice(0, -1).join(" ")} <span className="grad-text">{HERO_SLIDES[slide].title.split(" ").slice(-1)}</span>
          </h1>
          <p className="fade-up mt-5 max-w-2xl text-lg text-emerald-50/90" style={{ animationDelay: ".16s" }}>{HERO_SLIDES[slide].sub}</p>
          <form onSubmit={goSearch} className="glass fade-up mt-9 flex w-full max-w-2xl flex-col gap-2 rounded-3xl p-2 sm:flex-row sm:rounded-full" style={{ animationDelay: ".24s" }}>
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

    {/* ---------- FEATURED ---------- */}
    <section className={`${wrap} py-24`}>
      <SectionHead eyebrow="Featured turfs" title={<>Grounds you can <span className="grad-text">book today</span></>} sub="Every listing is checked by an admin before it appears here. Prices and free slots are shown up front." />
      {featured.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{featured.slice(0, 6).map((t) => <TurfCard key={t.id || t._id} turf={t} />)}</div> : <EmptyState title="No turfs listed yet" sub="No approved grounds are available right now. Turf owners can register and add the first real listing." action={<Link href="/register" className="btn-primary">List your turf</Link>} />}
      <div className="mt-10 text-center"><Link href="/turfs" className="btn-ghost">View all turfs <ArrowRight size={16} /></Link></div>
    </section>

    {/* ---------- CATEGORIES ---------- */}
    <section className="bg-nest-50 py-24 dark:bg-white/[.03]"><div className={wrap}>
      <SectionHead eyebrow="Sports" title={<>Pick your <span className="grad-text">sport</span></>} sub="Football under floodlights, rooftop box cricket, indoor futsal — choose a sport to see grounds near you." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{CATEGORIES.map((c) => (
        <Tilt key={c.sport}><Link href={`/turfs?sport=${c.sport}`} className="group relative block h-52 overflow-hidden rounded-3xl shadow-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.src} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
          <span className="absolute inset-0 bg-gradient-to-t from-nest-950/85 via-nest-950/25 to-transparent" />
          <span className="lift absolute bottom-5 left-5 right-5 text-white"><span className="text-2xl font-black">{c.name}</span>
            <span className="mt-1 flex items-center justify-between text-sm text-emerald-50/85">{c.desc}<ArrowRight className="transition group-hover:translate-x-1.5" /></span></span>
        </Link></Tilt>))}
      </div></div>
    </section>


    {/* ---------- HOW IT WORKS + TRUST ---------- */}
    <section className="grad-bg relative overflow-hidden py-24 text-white">
      <div className="orb -top-20 right-0 h-80 w-80 bg-nest-200/25" />
      <div className={`${wrap} relative`}>
        <SectionHead eyebrow="How it works" title="Booking in three steps" sub="No phone calls and no notebook. You see the free slots, pay, and the slot is yours." />
        <div className="grid gap-6 md:grid-cols-3">
          {[[Search, "Find your turf", "Search by sport, area and price. Listings show photos, facilities and the hourly rate."],
            [CalendarCheck2, "Pick a real slot", "The slot grid shows what is still free. The server blocks a second booking on the same slot."],
            [CreditCard, "Pay & play", "Pay with Stripe. Our server checks the payment before confirming your booking."]].map(([Icon, t, d], i) => {
            const I = Icon as typeof Search;
            return <Tilt key={t as string} className="h-full"><div className="glass h-full rounded-3xl p-7 !border-white/15 !bg-white/10">
              <div className="lift"><span className="inline-grid h-14 w-14 place-items-center rounded-2xl bg-nest-200 text-nest-900 shadow-lg"><I size={26} /></span>
              <p className="mt-5 text-sm font-black uppercase tracking-widest text-nest-200">Step {i + 1}</p>
              <h3 className="mt-1 text-2xl font-black">{t as string}</h3><p className="mt-2 text-emerald-50/85">{d as string}</p></div></div></Tilt>;
          })}
        </div>
        <div className="mt-12 grid gap-4 text-center sm:grid-cols-2 lg:grid-cols-4">
          {[[ShieldCheck, "Server-verified payments"], [BadgeCheck, "Admin-approved turfs"], [Clock3, "15-min slot hold"], [Users, "Player, owner & admin dashboards"]].map(([Icon, t]) => {
            const I = Icon as typeof Search;
            return <div key={t as string} className="flex items-center justify-center gap-2.5 rounded-full bg-white/10 px-5 py-3.5 font-semibold backdrop-blur"><I size={19} className="text-nest-200" />{t as string}</div>;
          })}
        </div>
      </div>
    </section>

    {/* ---------- TOP BOOKED ---------- */}
    <section className={`${wrap} py-24`}>
      <SectionHead eyebrow="Top experts" title={<>Grounds our experts <span className="grad-text">rate highest</span></>} sub="Approved grounds ranked by real bookings and player ratings." />
      {topBooked.length ? <div className="grid gap-6 md:grid-cols-3">{[...topBooked].sort((a, b) => turfBookings(b) - turfBookings(a)).slice(0, 3).map((t, i) => (
        <div key={t.id || t._id} className="relative"><span className="grad-bg absolute -left-2 -top-3 z-10 grid h-11 w-11 place-items-center rounded-2xl font-black text-nest-200 shadow-xl">#{i + 1}</span><TurfCard turf={t} /></div>))}
      </div> : <EmptyState title="No expert picks yet" sub="Top grounds will appear here after real players book approved turfs." />}
    </section>



    {/* ---------- WHY CLIENTS TRUST US ---------- */}
    <section className={`${wrap} py-24`}><div className="grid items-center gap-10 lg:grid-cols-2">
      <Tilt><div className="relative overflow-hidden rounded-[2.5rem] shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={TRUST_IMAGE} alt="Young players training on a turf" loading="lazy" className="h-[420px] w-full object-cover" />
        <span className="absolute inset-0 bg-gradient-to-t from-nest-950/70 via-transparent to-transparent" />
        <span className="glass lift absolute bottom-5 left-5 rounded-2xl px-5 py-3.5 font-black text-nest-900 dark:text-white">One slot. One booking. <span className="grad-text">Guaranteed by the server.</span></span>
      </div></Tilt>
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
            return <li key={t as string} className="card flex gap-4 p-5"><span className="grad-bg grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-nest-200 shadow-lg"><I size={22} /></span>
              <span><strong className="block">{t as string}</strong><span className="mt-0.5 block text-sm text-slate-600 dark:text-emerald-100/70">{d as string}</span></span></li>;
          })}
        </ul>
      </div>
    </div></section>

    {/* ---------- IMPACT IN NUMBERS (real data) ---------- */}
    <section className="grad-bg relative overflow-hidden py-20 text-white">
      <div className="orb -left-16 top-0 h-72 w-72 bg-nest-200/25" /><div className="orb -right-10 bottom-0 h-72 w-72 bg-lime-300/20" />
      <div className={`${wrap} relative`}>
        <SectionHead eyebrow="Our impact in numbers" title="TurfNest, by the real numbers" sub="Live counts from the platform database — updated as players and owners join." />
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {[[stats?.totalTurfs ?? 0, "Approved turfs listed"], [stats?.areas.length ?? 0, "Areas covered"], [stats?.totalPlayers ?? 0, "Registered players"], [stats?.totalOwners ?? 0, "Turf owners"]].map(([v, l]) => (
            <Tilt key={l as string}><div className="glass rounded-3xl p-7 text-center !border-white/15 !bg-white/10"><div className="lift">
              <p className="text-4xl font-black text-nest-200 sm:text-5xl"><CountUp value={v as number} /></p>
              <p className="mt-2 text-sm font-semibold text-emerald-50/85">{l as string}</p></div></div></Tilt>))}
        </div>
        <p className="mt-8 text-center text-sm font-semibold text-emerald-50/80">{stats ? `${stats.sports.length} sports · ${stats.totalBookings} bookings completed · ${stats.totalReviews} player reviews` : "Loading live platform counts…"}</p>
      </div>
    </section>

    {/* ---------- TESTIMONIALS (real reviews only) ---------- */}
    <section className={`${wrap} py-24`}>
      <SectionHead eyebrow="Client testimonials" title={<>What players <span className="grad-text">actually say</span></>} sub="Reviews can only be written after a completed booking — nothing here is made up." />
      {reviews.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{reviews.map((r) => (
        <Tilt key={r.id || r._id}><figure className="card h-full p-7"><div className="lift">
          <Quote className="text-nest-500" size={28} /><Stars value={r.rating} />
          <blockquote className="mt-3 leading-relaxed text-slate-700 dark:text-emerald-50/90">“{r.comment}”</blockquote>
          <figcaption className="mt-5 flex items-center gap-3">
            {r.playerImage ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.playerImage} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-nest-300" /> : <span className="grad-bg grid h-11 w-11 place-items-center rounded-full font-black text-nest-200">{r.playerName?.charAt(0) || "P"}</span>}
            <span><strong className="block text-sm">{r.playerName}</strong><span className="text-xs text-slate-500 dark:text-emerald-100/60">{r.turfName || "TurfNest player"}</span></span>
          </figcaption></div></figure></Tilt>))}
      </div> : <EmptyState title="No reviews yet" sub="The first testimonials will appear here after real players complete a booking and review their ground." action={<Link href="/turfs" className="btn-primary">Book a turf</Link>} />}
    </section>

    {/* ---------- LATEST TIPS & ARTICLES ---------- */}
    <section className="bg-nest-50 py-24 dark:bg-white/[.03]"><div className={wrap}>
      <SectionHead eyebrow="Latest tips & articles" title={<>Play smarter, <span className="grad-text">book smarter</span></>} sub="Short, practical guides for players and turf owners." />
      <div className="grid gap-6 md:grid-cols-3">{ARTICLES.map((a) => (
        <Tilt key={a.slug}><Link href={`/blog/${a.slug}`} className="card group block h-full overflow-hidden">
          <span className="relative block h-48 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
            <span className="chip absolute left-4 top-4 !bg-white/90">{a.tag}</span></span>
          <span className="lift block p-6"><span className="text-xs font-bold uppercase tracking-widest text-nest-600 dark:text-nest-300">{a.read}</span>
            <strong className="mt-2 block text-xl font-black leading-snug">{a.title}</strong>
            <span className="mt-2 block text-sm text-slate-600 dark:text-emerald-100/70">{a.excerpt}</span>
            <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-nest-700 dark:text-nest-200">Read article <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span></span>
        </Link></Tilt>))}
      </div>
      <div className="mt-10 text-center"><Link href="/blog" className="btn-ghost">All articles <ArrowRight size={16} /></Link></div>
    </div></section>

    {/* ---------- CHOOSE YOUR PLAN ---------- */}
    <section className={`${wrap} py-24`}>
      <SectionHead eyebrow="Choose your plan" title={<>Free for players, <span className="grad-text">free for owners</span></>} sub="No subscription and no hidden fee. You only pay the turf's hourly price when you book." />
      <div className="grid items-stretch gap-6 lg:grid-cols-3">
        {[[UserRound, "Player", "Free", "For teams and friends booking a ground.", ["Browse every approved turf", "Live slot grid & 15-min hold", "Stripe sandbox checkout", "Booking history & reviews"], "Create player account", false],
          [Trophy, "Turf Owner", "Free", "For grounds that want real online bookings.", ["List unlimited turfs", "Booking requests dashboard", "Payments overview", "Admin approval & support"], "List your turf", true],
          [Crown, "Club / Admin", "Talk to us", "For clubs managing many teams or grounds.", ["Everything in Owner", "Priority listing review", "Direct admin support", "Custom arrangements"], "Contact the admin", false]].map(([Icon, name, price, desc, feats, cta, hot]) => {
          const I = Icon as typeof Search;
          return <Tilt key={name as string} className="h-full"><div className={`relative h-full rounded-[2rem] p-8 ${hot ? "grad-bg text-white shadow-2xl" : "card"}`}>
            {hot ? <span className="chip absolute -top-3 left-8 !bg-nest-200 !text-nest-900">Most popular</span> : null}
            <div className="lift"><span className={`grid h-14 w-14 place-items-center rounded-2xl shadow-lg ${hot ? "bg-nest-200 text-nest-900" : "grad-bg text-nest-200"}`}><I size={26} /></span>
            <h3 className="mt-5 text-2xl font-black">{name as string}</h3>
            <p className={`mt-1 text-sm ${hot ? "text-emerald-50/85" : "text-slate-600 dark:text-emerald-100/70"}`}>{desc as string}</p>
            <p className="mt-5 text-4xl font-black">{price as string}{price === "Free" && <span className={`text-base font-semibold ${hot ? "text-emerald-50/80" : "text-slate-500"}`}> forever</span>}</p>
            <ul className="mt-6 space-y-3 text-sm font-medium">{(feats as string[]).map((f) => <li key={f} className="flex gap-2.5"><Check size={17} className={hot ? "text-nest-200" : "text-nest-600"} />{f}</li>)}</ul>
            <Link href={name === "Club / Admin" ? "/contact" : "/register"} className={`${hot ? "btn-primary !bg-none !bg-nest-200 !text-nest-900" : "btn-ghost"} mt-8 w-full`}>{cta as string} <ArrowRight size={16} /></Link></div>
          </div></Tilt>;
        })}
      </div>
    </section>

    {/* ---------- FAQ ---------- */}
    <section className={`${wrap} py-24`}>
      <SectionHead eyebrow="FAQ" title={<>Common <span className="grad-text">questions</span></>} />
      <div className="mx-auto max-w-3xl space-y-3">{FAQS.map((f, i) => (
        <div key={f.q} className="card overflow-hidden">
          <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} aria-expanded={openFaq === i} className="flex w-full items-center justify-between gap-4 p-5 text-left font-bold">{f.q}
            <ChevronDown className={`shrink-0 transition ${openFaq === i ? "rotate-180" : ""}`} /></button>
          {openFaq === i && <p className="fade-up px-5 pb-5 text-sm leading-relaxed text-slate-600 dark:text-emerald-100/75">{f.a}</p>}
        </div>))}
      </div>
    </section>

    {/* ---------- MEET ADMIN ---------- */}
    <section className={`${wrap} pb-24`}>
      <div className="grad-bg relative overflow-hidden rounded-[2.5rem] p-8 text-white sm:p-12">
        <div className="orb -right-10 -top-16 h-64 w-64 bg-nest-200/30" />
        <div className="relative grid items-center gap-8 md:grid-cols-[auto_1fr_auto]">
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src="https://ahsans-labib-ramin-portfolio.vercel.app/banner.webp?v=4" alt={ADMIN_INFO.name} className="floaty h-36 w-28 rounded-[2rem] bg-white/12 object-contain ring-1 ring-white/25 backdrop-blur" />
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
    <section className={`${wrap} pb-4`}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-[2.5rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=1600&auto=format&fit=crop" alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-nest-950/90 via-nest-950/40 to-transparent" />
          <div className="relative flex h-full min-h-[380px] flex-col justify-end p-8 text-white sm:p-10">
            <Trophy className="text-nest-200" size={36} />
            <h2 className="mt-4 text-4xl font-black leading-tight">Find a free slot for your next match.</h2>
            <p className="mt-2 max-w-md text-emerald-50/90">Create a free account, pick a time, and pay online. Your booking is confirmed as soon as payment is checked.</p>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/turfs" className="btn-primary">Browse turfs <ArrowRight size={16} /></Link><Link href="/register" className="btn-ghost !border-white/30 !bg-white/10 !text-white">Create free account</Link></div>
          </div>
        </div>
        <div className="card p-8 sm:p-10">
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
