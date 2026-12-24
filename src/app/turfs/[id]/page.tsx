"use client";
import { use, useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, BadgeCheck, CalendarDays, Clock3, CreditCard, Loader2, MapPin, Phone, ShieldCheck, Star, TicketCheck, Timer, Users } from "lucide-react";
import { apiGet, apiPost, apiTry, asList } from "@/lib/api";
import { fmtDate, money, personName, slugify, titleCase, turfBookings, turfId, turfImage, turfPrice, turfRating, type Review, type Turf } from "@/lib/types";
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
      // Old ID links keep working but canonicalise to the name slug.
      const slug = t.slug || slugify(t.name || t.title || "");
      if (slug && slug !== id) router.replace(`/turfs/${slug}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Turf not found.");
    } finally { setLoading(false); }
  }, [id, router]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => { if (!turf) return; let live = true;
    apiTry([`/reviews?turfId=${turfId(turf)}`]).then((d) => { if (live) setReviews(asList<Review>(d)); }).catch(() => {});
    const sport = turf.sport || turf.category || "";
    apiGet(`/turfs?sport=${encodeURIComponent(sport)}&limit=4`).then((r) => {
      if (live) setSimilar(asList<Turf>(r.data).filter((t) => turfId(t) !== turfId(turf)).slice(0, 3));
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
        turfId: turfId(turf) || id, date, bookingDate: date, startTime: hh(selected), endTime: hh(selected + duration), durationHours: duration,
        slot: `${hh(selected)}-${hh(selected + duration)}`, teamSize: Number(fd.get("teamSize") || 10),
        phone: String(fd.get("phone") || ""), note: String(fd.get("note") || ""),
      });
      const booking = (created.data.booking || created.data) as Record<string, unknown>;
      const bookingId = String(booking.id || booking._id || "");
      toast.success("Booking created — opening TurfNest payment page…");
      // Own premium payment page first; Stripe session is created only when
      // the player presses Pay there, and verified on the server afterwards.
      if (bookingId) { router.push(`/payment/${bookingId}`); return; }
      toast.info("Booking saved. Complete payment from your dashboard.");
      router.push(`/dashboard/${user?.role || "player"}/bookings`);
    } catch (err) { toast.error(err instanceof Error ? err.message : "Booking failed. The slot may have just been taken."); }
    finally { setSubmitting(false); }
  };
  const review = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) { router.push(`/login?next=${encodeURIComponent(`/turfs/${id}`)}`); return; }
    try {
      try { await apiPost("/reviews", { turfId: turf ? turfId(turf) : id, rating, comment }); }
      catch { await apiPost(`/turfs/${id}/reviews`, { rating, comment }); }
      toast.success("Review published. Thank you!"); setComment("");
      const d = await apiTry([`/reviews?turfId=${turf ? turfId(turf) : id}`]).catch(() => []);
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
        <div className="gradient-frame"><div className="detail-gallery shine relative overflow-hidden rounded-[2.4rem] shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[photo]} alt={turf.title} className="h-[500px] w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-nest-950/70 via-transparent to-transparent" />
          <div className="absolute inset-x-5 bottom-5 flex flex-col items-start gap-3 text-white">
            <div><span className="chip !bg-white/90">{titleCase(turf.sport || "Turf")}</span>
              <h1 className="mt-3 max-w-full break-words text-3xl font-black leading-[1.08] tracking-[-.035em] sm:text-5xl">{turf.title || turf.name}</h1>
              <p className="mt-1 inline-flex items-center gap-1.5 text-emerald-50/90"><MapPin size={15} /> {turf.location || turf.area || "Dhaka"}</p></div>
            <span className="glass rounded-[1.4rem] px-5 py-3 font-black text-white"><Star size={15} className="mr-1 inline fill-amber-400 text-amber-400" />{turfRating(turf).toFixed(1)} · {turfBookings(turf).toLocaleString()} bookings</span>
          </div>
        </div></div>
        {images.length > 1 && <div className="mt-3 grid grid-cols-4 gap-3">{images.slice(0, 4).map((src, i) => (
          <button key={src + i} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`} className={`thumb-3d overflow-hidden rounded-2xl ring-offset-2 transition ${photo === i ? "ring-4 ring-nest-400" : "opacity-75 hover:opacity-100"}`}>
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
              <span key={f} className="facility-chip flex items-center gap-2 rounded-2xl bg-nest-50 px-3.5 py-2.5 text-sm font-semibold dark:bg-white/5"><BadgeCheck size={16} className="shrink-0 text-nest-500" />{f}</span>))}</div></>}
          <h3 className="mt-7 text-lg font-black">Ground rules</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-emerald-100/75">{rules.map((r) => <li key={r} className="flex gap-2.5"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-nest-500" />{r}</li>)}</ul>
        </div>

        <div className="card shine mt-8 overflow-hidden p-7 sm:p-9">
          <span className="chip relative">Real player reviews</span><h2 className="relative mt-4 text-3xl font-black tracking-tight">Player reviews</h2>
          {reviews.length === 0 ? <p className="mt-3 text-slate-600 dark:text-emerald-100/70">No reviews yet — be the first to rate this ground after your match.</p>
            : <div className="mt-5 space-y-4">{reviews.map((r) => (
              <div key={r.id || r._id} className="review-card rounded-[1.7rem] border border-emerald-900/8 bg-gradient-to-br from-nest-50 to-white p-6 shadow-sm dark:border-white/8 dark:from-white/6 dark:to-white/3">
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
      <aside className="h-fit lg:sticky lg:top-28 lg:self-start">
        <div className="card shine booking-panel overflow-hidden">
          <div className="grad-bg pitch-lines relative p-5 text-white sm:p-6">
            <p className="relative"><span className="text-4xl font-black tracking-tight">{money(turfPrice(turf))}</span><span className="text-emerald-50/85"> /hour</span></p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-emerald-50/90"><ShieldCheck size={15} className="text-nest-200" /> Server-verified payment · no double booking</p>
          </div>
          <div className="relative p-5 sm:p-6">
            <label className="label" htmlFor="date"><CalendarDays size={15} className="mr-1 inline" /> Choose a date</label>
            <input id="date" type="date" min={today()} max={maxDate()} value={date} onChange={(e) => setDate(e.target.value)} className="input" />
            <p className="label mt-4">Duration</p>
            <div className="grid grid-cols-3 gap-2" role="listbox" aria-label="Booking duration">
              {[1, 2, 3].map((d) => (
                <button key={d} onClick={() => { setDuration(d); setSelected(null); }} aria-selected={duration === d}
                  className={`rounded-2xl px-2 py-2.5 text-sm font-black shadow-sm transition duration-300 ${duration === d ? "grad-bg text-white shadow-lg shadow-emerald-900/30" : "bg-nest-50 text-nest-800 ring-1 ring-nest-200 hover:-translate-y-0.5 hover:ring-nest-400 dark:bg-white/5 dark:text-nest-200 dark:ring-white/10"}`}>
                  {d} hour{d > 1 ? "s" : ""}</button>))}
            </div>
            <p className="label mt-4">Available slots {slotLoading && <Loader2 size={14} className="ml-1 inline animate-spin" />}</p>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6" role="listbox" aria-label="Time slots">
              {HOURS.map((h) => { const taken = !slotFree(h); return (
                <button key={h} disabled={taken} onClick={() => setSelected(h)} aria-selected={selected === h}
                  className={`rounded-xl px-1 py-2 text-[13px] font-black shadow-sm transition duration-300 ${taken ? "cursor-not-allowed bg-slate-100 text-slate-400 line-through dark:bg-white/5 dark:text-white/30"
                    : selected === h ? "grad-bg text-white shadow-lg shadow-emerald-900/30"
                    : "bg-nest-50 text-nest-800 ring-1 ring-nest-200 hover:-translate-y-0.5 hover:ring-nest-400 dark:bg-white/5 dark:text-nest-200 dark:ring-white/10"}`}>
                  {hh(h)}</button>); })}
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-emerald-100/60">Struck-through start times cannot fit your chosen duration. Bookings are 1–3 hours, up to 30 days ahead; free cancellation until 24 hours before the slot.</p>
            {selected !== null && <p className="fade-up mt-4 rounded-2xl bg-nest-50 p-4 text-sm font-semibold dark:bg-white/5">
              {fmtDate(date)} · {hh(selected)}–{hh(selected + duration)} · {duration} hour{duration > 1 ? "s" : ""} · <span className="text-nest-700 dark:text-nest-200">{money(turfPrice(turf) * duration)}</span></p>}
            <button onClick={openBooking} className="btn-primary mt-4 w-full"><CreditCard size={17} /> {user ? "Book this slot" : "Login to book"}</button>
            <p className="mt-3 text-center text-xs text-slate-500 dark:text-emerald-100/60">TurfNest payment page · Stripe sandbox test card 4242 4242 4242 4242</p>
          </div>
        </div>
      </aside>
    </div>

    {similar.length > 0 && <div className="mt-16">
      <span className="chip">Keep exploring</span><h2 className="mt-4 text-4xl font-black tracking-tight">Similar <span className="grad-text">grounds</span></h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{similar.map((t) => <TurfCard key={turfId(t)} turf={t} />)}</div>
    </div>}
    {similar.length === 0 && <div className="mt-16"><EmptyState title="More grounds coming soon" sub="New turfs are approved by the admin every week." /></div>}

    <Modal open={modal} onClose={() => setModal(false)} title="Confirm your booking" eyebrow="Match ticket" icon={<TicketCheck size={22} />} size="md"
      subtitle="One last check — then your slot is held for 15 minutes while you pay on TurfNest.">
      <form onSubmit={book} className="space-y-5">
        {/* match-ticket stub */}
        <div className="relative overflow-hidden rounded-[1.8rem] shadow-[0_30px_60px_-32px_rgba(6,40,26,.85)] ring-1 ring-nest-200/60 dark:ring-white/10">
          <div className="grad-bg relative px-6 py-5 text-white">
            <p className="text-[10px] font-black uppercase tracking-[.26em] text-nest-200">Your ground</p>
            <p className="mt-1.5 break-words text-2xl font-black leading-tight tracking-[-.02em]">{turf.title}</p>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-50/85"><MapPin size={14} className="text-nest-300" /> {turf.area || turf.location || "Dhaka"}</p>
          </div>
          <div className="modal-field-panel grid grid-cols-3 divide-x divide-emerald-900/8 rounded-none border-0 dark:divide-white/8">
            {[
              { icon: <CalendarDays size={16} />, label: "Match date", value: fmtDate(date) },
              { icon: <Clock3 size={16} />, label: "Kick-off slot", value: selected !== null ? `${hh(selected)}–${hh(selected + duration)}` : "—" },
              { icon: <Timer size={16} />, label: "Duration", value: `${duration} hour${duration > 1 ? "s" : ""}` },
            ].map((r) => <div key={r.label} className="px-4 py-4 text-center sm:px-5">
              <span className="mx-auto grid h-9 w-9 place-items-center rounded-xl bg-nest-100 text-nest-700 ring-1 ring-nest-300/50 dark:bg-white/8 dark:text-nest-200">{r.icon}</span>
              <p className="mt-2.5 text-[9px] font-black uppercase tracking-[.2em] text-slate-500 dark:text-emerald-100/55">{r.label}</p>
              <p className="mt-1 break-words text-sm font-black leading-snug">{r.value}</p>
            </div>)}
          </div>
          <div className="modal-perforation mx-6" aria-hidden="true" />
          <div className="modal-field-panel flex items-center justify-between gap-4 rounded-none border-0 px-6 py-4">
            <span className="text-[10px] font-black uppercase tracking-[.24em] text-slate-500 dark:text-emerald-100/55">Total due</span>
            <span className="text-3xl font-black tracking-[-.03em] text-nest-700 dark:text-nest-200">{money(turfPrice(turf) * duration)}</span>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="phone"><span className="inline-flex items-center gap-1.5"><Phone size={13} className="text-nest-600 dark:text-nest-300" /> Phone</span></label>
            <input id="phone" name="phone" required className="input !py-3.5" placeholder="01XXXXXXXXX" defaultValue={user?.phone || ""} /></div>
          <div><label className="label" htmlFor="teamSize"><span className="inline-flex items-center gap-1.5"><Users size={13} className="text-nest-600 dark:text-nest-300" /> Team size</span></label>
            <input id="teamSize" name="teamSize" type="number" min={2} max={30} defaultValue={10} className="input !py-3.5" /></div>
        </div>
        <div><label className="label" htmlFor="note">Note for the owner <span className="font-semibold text-slate-400">(optional)</span></label>
          <textarea id="note" name="note" rows={2} className="input" placeholder="e.g. Need bibs and a referee" /></div>
        <button disabled={submitting} className="btn-primary w-full !py-4 text-base">{submitting ? <Loader2 className="animate-spin" size={18} /> : <CreditCard size={18} />} Create booking & continue to payment</button>
        <p className="flex items-center justify-center gap-2 text-center text-xs font-semibold text-slate-500 dark:text-emerald-100/60">
          <ShieldCheck size={14} className="shrink-0 text-nest-600 dark:text-nest-300" /> Slot held 15 minutes · payment verified on our server · no double booking</p>
      </form>
    </Modal>
  </section>;
}
