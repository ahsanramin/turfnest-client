"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, BadgeCheck, CalendarCheck2, ChevronDown, ChevronLeft, ChevronRight, Clock3, CreditCard, Mail, MapPin, Phone, Quote, Search, ShieldCheck, Sparkles, Star, Trophy, Users, Zap } from "lucide-react";
import { apiGet, asList } from "@/lib/api";
import { ADMIN_INFO, ARTICLES, CATEGORIES, COACHES, FAQS, FALLBACK_TURFS, HERO_SLIDES, PLANS, REVIEWS } from "@/lib/data";
import { money, turfBookings, type Turf } from "@/lib/types";
import { TurfCard } from "@/components/TurfCard";
import { SectionHead, Stars, Tilt } from "@/components/ui";

const wrap = "mx-auto max-w-7xl px-4 sm:px-6";
function useTurfs(query: string) {
  const [turfs, setTurfs] = useState<Turf[]>(FALLBACK_TURFS);
  useEffect(() => { let live = true;
    apiGet(`/turfs?${query}`).then((r) => { const list = asList<Turf>(r.data); if (live && list.length) setTurfs(list); }).catch(() => { /* showcase fallback stays */ });
    return () => { live = false; };
  }, [query]);
  return turfs;
}
function Counter({ to, suffix }: { to: number; suffix: string }) {
  const [v, setV] = useState(0);
  useEffect(() => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(to); return; }
    const t0 = performance.now(); let raf = 0;
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1600); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v.toLocaleString()}{suffix}</>;
}

export default function HomePage() {
  const router = useRouter();
  const [slide, setSlide] = useState(0); const [paused, setPaused] = useState(false);
  const [search, setSearch] = useState(""); const [sport, setSport] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const featured = useTurfs("featured=true&limit=6");
  const topBooked = useTurfs("sort=popular&limit=3");
  useEffect(() => { if (paused) return; const id = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5000); return () => clearInterval(id); }, [paused]);
  const goSearch = (e: FormEvent) => { e.preventDefault(); const q = new URLSearchParams(); if (search) q.set("search", search); if (sport) q.set("sport", sport); router.push(`/turfs${q.toString() ? `?${q}` : ""}`); };
  const contact = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); toast.success("Message received! We'll reply within one working day."); e.currentTarget.reset(); };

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
          <span className="glass fade-up inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-nest-100"><Sparkles size={15} className="text-nest-200" /> Bangladesh&apos;s premium turf booking nest</span>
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
            <span className="inline-flex items-center gap-1.5"><Star size={15} className="fill-amber-400 text-amber-400" /> 4.9 player rating</span>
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

    {/* ---------- IMPACT STATS ---------- */}
    <section className={`${wrap} relative z-10 -mt-14`}>
      <div className="glass grid grid-cols-2 gap-6 rounded-[2rem] p-8 text-center lg:grid-cols-4">
        {[[120, "+", "Partner turfs & courts"], [25000, "+", "Matches booked"], [48000, "+", "Happy players"], [98, "%", "On-time confirmations"]].map(([n, s, l]) => (
          <div key={l as string}><p className="grad-text text-4xl font-black"><Counter to={n as number} suffix={s as string} /></p><p className="mt-1 text-sm font-semibold text-slate-600 dark:text-emerald-100/70">{l}</p></div>))}
      </div>
    </section>

    {/* ---------- FEATURED ---------- */}
    <section className={`${wrap} py-24`}>
      <SectionHead eyebrow="Featured turfs" title={<>Hand-picked grounds, <span className="grad-text">ready tonight</span></>} sub="Admin-verified listings with premium surfaces, floodlights and honest slot availability." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{featured.slice(0, 6).map((t) => <TurfCard key={t.id || t._id} turf={t} />)}</div>
      <div className="mt-10 text-center"><Link href="/turfs" className="btn-ghost">View all turfs <ArrowRight size={16} /></Link></div>
    </section>

    {/* ---------- CATEGORIES ---------- */}
    <section className="bg-nest-50 py-24 dark:bg-white/[.03]"><div className={wrap}>
      <SectionHead eyebrow="Categories" title={<>Every game has a <span className="grad-text">home here</span></>} sub="From floodlit football to rooftop box cricket — pick your sport, we will find the nest." />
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

    {/* ---------- EXPERTS / COACHES ---------- */}
    <section className={`${wrap} py-24`}>
      <SectionHead eyebrow="Experts & coaches" title={<>Train with <span className="grad-text">certified coaches</span></>} sub="Book a session with licensed coaches who train at TurfNest partner grounds." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{COACHES.map((c) => (
        <Tilt key={c.name} className="h-full"><article className="card h-full overflow-hidden">
          <div className="relative h-48 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.src} alt={c.name} loading="lazy" className="h-full w-full object-cover" />
            <span className="chip absolute left-3 top-3 !bg-white/90">{c.sport}</span></div>
          <div className="p-5"><h3 className="font-black">{c.name}</h3><p className="text-xs font-semibold text-nest-700 dark:text-nest-200">{c.exp}</p>
            <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-emerald-100/70">{c.bio}</p>
            <div className="mt-4 flex items-center justify-between"><Stars value={c.rating} /><span className="font-black text-nest-700 dark:text-nest-200">{money(c.price)}<span className="text-xs font-medium text-slate-500">/session</span></span></div>
          </div></article></Tilt>))}
      </div>
      <div className="mt-10 text-center"><Link href="/coaches" className="btn-ghost">Meet all coaches <ArrowRight size={16} /></Link></div>
    </section>

    {/* ---------- HOW IT WORKS + TRUST ---------- */}
    <section className="grad-bg relative overflow-hidden py-24 text-white">
      <div className="orb -top-20 right-0 h-80 w-80 bg-nest-200/25" />
      <div className={`${wrap} relative`}>
        <SectionHead eyebrow="How it works" title="From search to kickoff in three steps" sub="No phone calls. No notebook promises. Just real slots and verified payments." />
        <div className="grid gap-6 md:grid-cols-3">
          {[[Search, "Find your turf", "Search by sport, area and price. Every listing is admin-approved with real photos and facilities."],
            [CalendarCheck2, "Pick a real slot", "The slot grid shows live availability. One slot, one booking — enforced by the database itself."],
            [CreditCard, "Pay & play", "Secure Stripe sandbox checkout, verified on our server before your booking is confirmed."]].map(([Icon, t, d], i) => {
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
      <SectionHead eyebrow="Top booked" title={<>The grounds everyone <span className="grad-text">keeps rebooking</span></>} sub="Ranked by real completed bookings on the platform." />
      <div className="grid gap-6 md:grid-cols-3">{[...topBooked].sort((a, b) => turfBookings(b) - turfBookings(a)).slice(0, 3).map((t, i) => (
        <div key={t.id || t._id} className="relative"><span className="grad-bg absolute -left-2 -top-3 z-10 grid h-11 w-11 place-items-center rounded-2xl font-black text-nest-200 shadow-xl">#{i + 1}</span><TurfCard turf={t} /></div>))}
      </div>
    </section>

    {/* ---------- TESTIMONIALS ---------- */}
    <section className="bg-nest-50 py-24 dark:bg-white/[.03]"><div className={wrap}>
      <SectionHead eyebrow="Testimonials" title={<>Players & owners <span className="grad-text">love the nest</span></>} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{REVIEWS.map((r) => (
        <Tilt key={r.name} className="h-full"><figure className="card h-full p-6"><Quote className="text-nest-400" />
          <blockquote className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-emerald-50/85">“{r.text}”</blockquote>
          <figcaption className="mt-5 flex items-center gap-3"><span className="grad-bg grid h-11 w-11 place-items-center rounded-full font-black text-nest-200">{r.name[0]}</span>
            <span><span className="block font-bold">{r.name}</span><span className="block text-xs text-slate-500 dark:text-emerald-100/60">{r.role}</span></span></figcaption>
          <div className="mt-3"><Stars value={r.rating} /></div></figure></Tilt>))}
      </div></div>
    </section>

    {/* ---------- ARTICLES ---------- */}
    <section className={`${wrap} py-24`}>
      <SectionHead eyebrow="From the nest journal" title={<>Guides, tactics & <span className="grad-text">owner playbooks</span></>} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{ARTICLES.map((a) => (
        <Tilt key={a.slug} className="h-full"><Link href={`/articles/${a.slug}`} className="card block h-full overflow-hidden">
          <div className="h-40 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={a.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 hover:scale-110" /></div>
          <div className="p-5"><span className="chip">{a.tag}</span><h3 className="mt-3 line-clamp-2 font-black leading-snug">{a.title}</h3>
            <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-emerald-100/70">{a.excerpt}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-nest-700 dark:text-nest-200"><Clock3 size={13} /> {a.mins} min read <ArrowRight size={13} /></p></div>
        </Link></Tilt>))}
      </div>
      <div className="mt-10 text-center"><Link href="/articles" className="btn-ghost">All articles <ArrowRight size={16} /></Link></div>
    </section>

    {/* ---------- PLANS ---------- */}
    <section className="bg-nest-50 py-24 dark:bg-white/[.03]"><div className={wrap}>
      <SectionHead eyebrow="Plans" title={<>Simple plans for <span className="grad-text">players & owners</span></>} sub="Start free. Upgrade when the nest becomes your home ground." />
      <div className="grid items-stretch gap-6 lg:grid-cols-3">{PLANS.map((p) => (
        <Tilt key={p.name} className="h-full"><div className={`relative h-full rounded-[2rem] p-8 ${p.featured ? "grad-bg text-white shadow-2xl shadow-emerald-900/40" : "card"}`}>
          {p.featured && <span className="badge absolute -top-3 left-1/2 -translate-x-1/2 bg-nest-200 px-4 py-1 text-nest-900">Most popular</span>}
          <h3 className="text-xl font-black">{p.name}</h3><p className={`mt-1 text-sm ${p.featured ? "text-emerald-50/85" : "text-slate-600 dark:text-emerald-100/70"}`}>{p.tagline}</p>
          <p className="mt-6"><span className="text-5xl font-black">{money(p.price)}</span><span className="font-semibold opacity-70"> /{p.period}</span></p>
          <ul className="mt-6 space-y-3 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2.5"><BadgeCheck size={18} className="shrink-0 text-nest-400" />{f}</li>)}</ul>
          <Link href={p.name.startsWith("Owner") ? "/register" : "/plans"} className={`${p.featured ? "btn-primary !bg-none !bg-nest-200 !text-nest-900" : "btn-ghost"} mt-8 w-full`}>{p.cta}</Link>
        </div></Tilt>))}
      </div></div>
    </section>

    {/* ---------- FAQ ---------- */}
    <section className={`${wrap} py-24`}>
      <SectionHead eyebrow="FAQ" title={<>Questions, <span className="grad-text">answered</span></>} />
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
          <span className="floaty grid h-28 w-28 place-items-center rounded-[2rem] bg-white/12 text-4xl font-black text-nest-200 ring-1 ring-white/25 backdrop-blur">AR</span>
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
          <img src={HERO_SLIDES[3].src} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-nest-950/90 via-nest-950/40 to-transparent" />
          <div className="relative flex h-full min-h-[380px] flex-col justify-end p-8 text-white sm:p-10">
            <Trophy className="text-nest-200" size={36} />
            <h2 className="mt-4 text-4xl font-black leading-tight">Your next match is one slot away.</h2>
            <p className="mt-2 max-w-md text-emerald-50/90">Join thousands of players booking floodlit turfs across Bangladesh — free to start, confirmed in seconds.</p>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/turfs" className="btn-primary">Browse turfs <ArrowRight size={16} /></Link><Link href="/register" className="btn-ghost !border-white/30 !bg-white/10 !text-white">Create free account</Link></div>
          </div>
        </div>
        <div className="card p-8 sm:p-10">
          <span className="chip">Contact us</span>
          <h2 className="mt-3 text-3xl font-black">Talk to the nest</h2>
          <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-emerald-100/70">
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> Dhaka, Bangladesh</span>
            <span className="inline-flex items-center gap-1.5"><Mail size={14} /> {ADMIN_INFO.email}</span>
            <span className="inline-flex items-center gap-1.5"><Phone size={14} /> {ADMIN_INFO.phone}</span></p>
          <form onSubmit={contact} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="c-name">Your name</label><input id="c-name" required className="input" placeholder="Full name" /></div>
            <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" type="email" required className="input" placeholder="you@example.com" /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" required rows={4} className="input" placeholder="How can we help?" /></div>
            <button className="btn-primary sm:col-span-2">Send message <ArrowRight size={16} /></button>
          </form>
        </div>
      </div>
    </section>
  </>;
}
