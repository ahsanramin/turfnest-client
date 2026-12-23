"use client";
import { use, useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, BadgeCheck, CalendarDays, Clock3, CreditCard, Loader2, MapPin, ShieldCheck, Star } from "lucide-react";
import { apiGet, apiPost, apiTry, asList } from "@/lib/api";
import { fmtDate, money, personName, titleCase, turfBookings, turfId, turfImage, turfPrice, turfRating, type Review, type Turf } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { TurfCard } from "@/components/TurfCard";
import { EmptyState, ErrorState, Modal, Stars, StatusBadge } from "@/components/ui";

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 06:00–23:00 starts
const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;
const today = () => new Date(Date.now() + 6 * 60 * 60_000).toISOString().slice(0, 10); // Asia/Dhaka
const maxDate = () => new Date(Date.now() + 6 * 60 * 60_000 + 30 * 86_400_000).toISOString().slice(0, 10); // 30 days ahead

function bookedHours(payload: unknown): Set<number> {
  const out = new Set<number>();
  const scan = (v: unknown) => {
    if (typeof v === "string") { const m = v.match(/(\d{1,2}):\d{2}/); if (m) out.add(Number(m[1])); }
    else if (Array.isArray(v)) v.forEach(scan);
    else if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if (o.available === false || o.isBooked === true || o.booked === true) scan(o.startTime ?? o.start_time ?? o.slot ?? o.time);
      else if (o.startTime || o.start_time || o.slot) { if (!("available" in o)) scan(o.startTime ?? o.start_time ?? o.slot); }
      else Object.values(o).forEach(scan);
    }
  };
  scan(payload); return out;
}

export default function TurfDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth(); const router = useRouter();
  const [turf, setTurf] = useState<Turf | null>(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [photo, setPhoto] = useState(0);
  const [date, setDate] = useState(today());
  const [booked, setBooked] = useState<Set<number>>(new Set());
  const [slotLoading, setSlotLoading] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [duration, setDuration] = useState(1); // 1-3 hours, enforced on the server too
  const [modal, setModal] = useState(false); const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]); const [similar, setSimilar] = useState<Turf[]>([]);
  const [rating, setRating] = useState(5); const [comment, setComment] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const r = await apiGet<Turf>(`/turfs/${id}`);
      const t = (r.data as { turf?: Turf }).turf || r.data;
      setTurf(t);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Turf not found.");
    } finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => { if (!turf) return; let live = true;
    apiTry([`/turfs/${id}/reviews`, `/reviews?turfId=${id}`]).then((d) => { if (live) setReviews(asList<Review>(d)); }).catch(() => {});
    const sport = turf.sport || turf.category || "";
    apiGet(`/turfs?sport=${encodeURIComponent(sport)}&limit=4`).then((r) => {
      if (live) setSimilar(asList<Turf>(r.data).filter((t) => turfId(t) !== id).slice(0, 3));
    }).catch(() => { if (live) setSimilar([]); });
    return () => { live = false; };
  }, [turf, id]);

  useEffect(() => { let live = true; setSlotLoading(true); setSelected(null);
    apiTry([`/turfs/${id}/availability?date=${date}`, `/bookings/availability?turfId=${id}&date=${date}`])
      .then((d) => { if (live) setBooked(bookedHours(d)); })
      .catch(() => { if (live) setBooked(new Set()); })
      .finally(() => { if (live) setSlotLoading(false); });
    return () => { live = false; };
  }, [id, date]);

  const images = useMemo(() => (turf?.images?.length ? turf.images : [turfImage(turf || ({} as Turf))]), [turf]);
  const isPast = (h: number) => date === today() && h <= new Date().getHours();
  // A start hour is usable only if every hour of the chosen duration is free.
  const slotFree = (h: number) => h + duration <= 24 && Array.from({ length: duration }, (_, i) => h + i).every((x) => !booked.has(x) && !isPast(x));

  const openBooking = () => {
    if (selected === null) { toast.error("Pick an available slot first."); return; }
    if (!user) { toast.info("Login required to book — we'll bring you right back."); router.push(`/login?next=${encodeURIComponent(`/turfs/${id}`)}`); return; }
    setModal(true);
  };
  const book = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (!turf || selected === null) return;
    const fd = new FormData(e.currentTarget);
    setSubmitting(true);
    try {
      const created = await apiPost<Record<string, unknown>>("/bookings", {
        turfId: id, date, bookingDate: date, startTime: hh(selected), endTime: hh(selected + duration), durationHours: duration,
        slot: `${hh(selected)}-${hh(selected + duration)}`, teamSize: Number(fd.get("teamSize") || 10),
        phone: String(fd.get("phone") || ""), note: String(fd.get("note") || ""),
      });
      const booking = (created.data.booking || created.data) as Record<string, unknown>;
      const bookingId = String(booking.id || booking._id || "");
      toast.success("Booking created — redirecting to secure checkout…");
      // Stripe hosted checkout: server builds the session from the booking amount.
      let url = "";
      for (const path of ["/payments/checkout", "/payments/create-checkout-session", "/payments/stripe/checkout"]) {
        try { const r = await apiPost<Record<string, unknown>>(path, { bookingId }); const d = (r.data.session || r.data) as Record<string, unknown>;
          url = String(d.url || d.checkoutUrl || d.sessionUrl || ""); if (url) break; } catch { /* try next */ }
      }
      if (url) { window.location.href = url; return; }
      toast.info("Booking saved. Complete payment from your dashboard.");
      router.push(`/dashboard/${user?.role || "player"}`);
    } catch (err) { toast.error(err instanceof Error ? err.message : "Booking failed. The slot may have just been taken."); }
    finally { setSubmitting(false); }
  };
  const review = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) { router.push(`/login?next=${encodeURIComponent(`/turfs/${id}`)}`); return; }
    try {
      try { await apiPost("/reviews", { turfId: id, rating, comment }); }
      catch { await apiPost(`/turfs/${id}/reviews`, { rating, comment }); }
      toast.success("Review published. Thank you!"); setComment("");
      const d = await apiTry([`/turfs/${id}/reviews`, `/reviews?turfId=${id}`]).catch(() => []);
      setReviews(asList<Review>(d));
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not publish review."); }
  };

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-busy="true"><div className="skeleton h-96 rounded-[2rem]" /><div className="skeleton mt-6 h-8 w-1/2 rounded" /><div className="skeleton mt-4 h-40 rounded-3xl" /></div>;
  if (error || !turf) return <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><ErrorState message={error || "Turf not found."} onRetry={load} /></div>;
  const rules = Array.isArray(turf.rules) ? turf.rules : turf.rules ? [turf.rules] : ["Arrive 10 minutes before your slot.", "Only turf shoes / non-marking soles on the surface.", "Cancellation follows the policy in your dashboard."];

  return <section className="premium-section mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
    <Link href="/turfs" className="inline-flex items-center gap-2 font-semibold text-nest-700 dark:text-nest-200"><ArrowLeft size={16} /> All turfs</Link>
    <div className="mt-6 grid gap-8 lg:grid-cols-[1.55fr_1fr]">
      <div>
        <div className="gradient-frame"><div className="shine relative overflow-hidden rounded-[2.4rem] shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[photo]} alt={turf.title} className="h-[500px] w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-nest-950/70 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white">
            <div><span className="chip !bg-white/90">{titleCase(turf.sport || "Turf")}</span>
              <h1 className="mt-3 text-4xl font-black tracking-[-.035em] sm:text-5xl">{turf.title || turf.name}</h1>
              <p className="mt-1 inline-flex items-center gap-1.5 text-emerald-50/90"><MapPin size={15} /> {turf.location || turf.area || "Dhaka"}</p></div>
            <span className="glass rounded-[1.4rem] px-5 py-3 font-black text-white"><Star size={15} className="mr-1 inline fill-amber-400 text-amber-400" />{turfRating(turf).toFixed(1)} · {turfBookings(turf).toLocaleString()} bookings</span>
          </div>
        </div></div>
        {images.length > 1 && <div className="mt-3 grid grid-cols-4 gap-3">{images.slice(0, 4).map((src, i) => (
          <button key={src + i} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`} className={`overflow-hidden rounded-2xl ring-offset-2 transition ${photo === i ? "ring-4 ring-nest-400" : "opacity-75 hover:opacity-100"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt="" className="h-20 w-full object-cover" /></button>))}</div>}

        <div className="card shine mt-8 overflow-hidden p-7 sm:p-9">
          <span className="chip relative">Ground profile</span><h2 className="relative mt-4 text-3xl font-black tracking-tight">About this ground</h2>
          <p className="mt-3 leading-relaxed text-slate-600 dark:text-emerald-100/75">{turf.description || "Playing surface with floodlights, changing rooms and space for your whole squad."}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="chip">{titleCase(turf.surfaceType || turf.surface_type || "Artificial grass")}</span>
            <span className="chip">{titleCase(turf.indoorOutdoor || turf.indoor_outdoor || "Outdoor")}</span>
            <span className="chip"><Clock3 size={12} /> {turf.openingTime || "06:00"} – {turf.closingTime || "24:00"}</span>
            {turf.status && <StatusBadge status={turf.status} />}
          </div>
          {!!turf.facilities?.length && <><h3 className="mt-7 text-lg font-black">Facilities</h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">{turf.facilities.map((f) => (
              <span key={f} className="flex items-center gap-2 rounded-2xl bg-nest-50 px-3.5 py-2.5 text-sm font-semibold dark:bg-white/5"><BadgeCheck size={16} className="shrink-0 text-nest-500" />{f}</span>))}</div></>}
          <h3 className="mt-7 text-lg font-black">Ground rules</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-emerald-100/75">{rules.map((r) => <li key={r} className="flex gap-2.5"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-nest-500" />{r}</li>)}</ul>
        </div>

        <div className="card shine mt-8 overflow-hidden p-7 sm:p-9">
          <span className="chip relative">Real player reviews</span><h2 className="relative mt-4 text-3xl font-black tracking-tight">Player reviews</h2>
          {reviews.length === 0 ? <p className="mt-3 text-slate-600 dark:text-emerald-100/70">No reviews yet — be the first to rate this ground after your match.</p>
            : <div className="mt-5 space-y-4">{reviews.map((r) => (
              <div key={r.id || r._id} className="rounded-[1.7rem] border border-emerald-900/8 bg-gradient-to-br from-nest-50 to-white p-6 shadow-sm dark:border-white/8 dark:from-white/6 dark:to-white/3">
                <div className="flex items-center justify-between gap-3"><p className="font-bold">{r.name || personName(r.user || r.player)}</p><Stars value={Number(r.rating || 5)} /></div>
                <p className="mt-2 text-sm text-slate-600 dark:text-emerald-100/75">{r.comment || r.text}</p>
                {r.createdAt && <p className="mt-2 text-xs text-slate-400">{fmtDate(r.createdAt)}</p>}</div>))}</div>}
          <form onSubmit={review} className="mt-6 border-t border-emerald-900/10 pt-6 dark:border-white/10">
            <label className="label" htmlFor="review-text">Write a review</label>
            <div className="mb-3 flex gap-1">{[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}><Star size={24} className={n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-white/25"} /></button>))}</div>
            <textarea id="review-text" value={comment} onChange={(e) => setComment(e.target.value)} required rows={3} className="input" placeholder="How was the surface, lighting and staff?" />
            <button className="btn-primary mt-4">{user ? "Publish review" : "Login to review"}</button>
          </form>
        </div>
      </div>

      {/* Booking panel */}
      <aside className="h-fit lg:sticky lg:top-24">
        <div className="card shine overflow-hidden">
          <div className="grad-bg pitch-lines relative p-7 text-white">
            <p className="relative"><span className="text-5xl font-black tracking-tight">{money(turfPrice(turf))}</span><span className="text-emerald-50/85"> /hour</span></p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-emerald-50/90"><ShieldCheck size={15} className="text-nest-200" /> Server-verified payment · no double booking</p>
          </div>
          <div className="relative p-7">
            <label className="label" htmlFor="date"><CalendarDays size={15} className="mr-1 inline" /> Choose a date</label>
            <input id="date" type="date" min={today()} max={maxDate()} value={date} onChange={(e) => setDate(e.target.value)} className="input" />
            <p className="label mt-5">Duration</p>
            <div className="grid grid-cols-3 gap-2" role="listbox" aria-label="Booking duration">
              {[1, 2, 3].map((d) => (
                <button key={d} onClick={() => { setDuration(d); setSelected(null); }} aria-selected={duration === d}
                  className={`rounded-2xl px-2 py-2.5 text-sm font-black shadow-sm transition duration-300 ${duration === d ? "grad-bg text-white shadow-lg shadow-emerald-900/30" : "bg-nest-50 text-nest-800 ring-1 ring-nest-200 hover:-translate-y-0.5 hover:ring-nest-400 dark:bg-white/5 dark:text-nest-200 dark:ring-white/10"}`}>
                  {d} hour{d > 1 ? "s" : ""}</button>))}
            </div>
            <p className="label mt-5">Available slots {slotLoading && <Loader2 size={14} className="ml-1 inline animate-spin" />}</p>
            <div className="grid grid-cols-3 gap-2" role="listbox" aria-label="Time slots">
              {HOURS.map((h) => { const taken = !slotFree(h); return (
                <button key={h} disabled={taken} onClick={() => setSelected(h)} aria-selected={selected === h}
                  className={`rounded-2xl px-2 py-3 text-sm font-black shadow-sm transition duration-300 ${taken ? "cursor-not-allowed bg-slate-100 text-slate-400 line-through dark:bg-white/5 dark:text-white/30"
                    : selected === h ? "grad-bg text-white shadow-lg shadow-emerald-900/30"
                    : "bg-nest-50 text-nest-800 ring-1 ring-nest-200 hover:-translate-y-0.5 hover:ring-nest-400 dark:bg-white/5 dark:text-nest-200 dark:ring-white/10"}`}>
                  {hh(h)}</button>); })}
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-emerald-100/60">Struck-through start times cannot fit your chosen duration. Bookings are 1–3 hours, up to 30 days ahead; free cancellation until 24 hours before the slot.</p>
            {selected !== null && <p className="fade-up mt-4 rounded-2xl bg-nest-50 p-4 text-sm font-semibold dark:bg-white/5">
              {fmtDate(date)} · {hh(selected)}–{hh(selected + duration)} · {duration} hour{duration > 1 ? "s" : ""} · <span className="text-nest-700 dark:text-nest-200">{money(turfPrice(turf) * duration)}</span></p>}
            <button onClick={openBooking} className="btn-primary mt-5 w-full"><CreditCard size={17} /> {user ? "Book this slot" : "Login to book"}</button>
            <p className="mt-3 text-center text-xs text-slate-500 dark:text-emerald-100/60">Stripe sandbox checkout · test card 4242 4242 4242 4242</p>
          </div>
        </div>
      </aside>
    </div>

    {similar.length > 0 && <div className="mt-16">
      <span className="chip">Keep exploring</span><h2 className="mt-4 text-4xl font-black tracking-tight">Similar <span className="grad-text">grounds</span></h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{similar.map((t) => <TurfCard key={turfId(t)} turf={t} />)}</div>
    </div>}
    {similar.length === 0 && <div className="mt-16"><EmptyState title="More grounds coming soon" sub="New turfs are approved by the admin every week." /></div>}

    <Modal open={modal} onClose={() => setModal(false)} title="Confirm your booking">
      <form onSubmit={book} className="space-y-4">
        <div className="rounded-[1.7rem] border border-emerald-900/8 bg-gradient-to-br from-nest-50 to-white p-6 dark:border-white/8 dark:from-white/6 dark:to-white/3">
          <p className="font-black">{turf.title}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-emerald-100/75">{fmtDate(date)} · {selected !== null ? `${hh(selected)}–${hh(selected + duration)}` : ""} · {duration} hour{duration > 1 ? "s" : ""} · {money(turfPrice(turf) * duration)}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" required className="input" placeholder="01XXXXXXXXX" defaultValue={user?.phone || ""} /></div>
          <div><label className="label" htmlFor="teamSize">Team size</label><input id="teamSize" name="teamSize" type="number" min={2} max={30} defaultValue={10} className="input" /></div>
        </div>
        <div><label className="label" htmlFor="note">Note for the owner (optional)</label><textarea id="note" name="note" rows={2} className="input" placeholder="e.g. Need bibs and a referee" /></div>
        <button disabled={submitting} className="btn-primary w-full">{submitting ? <Loader2 className="animate-spin" size={17} /> : <CreditCard size={17} />} Create booking & pay with Stripe</button>
        <p className="text-center text-xs text-slate-500 dark:text-emerald-100/60">Your slot is held while you complete sandbox checkout. Payment is verified on our server.</p>
      </form>
    </Modal>
  </section>;
}
