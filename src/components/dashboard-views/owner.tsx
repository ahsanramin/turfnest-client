"use client";
import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarCheck2, ImagePlus, Loader2, MapPinned, Pencil, Plus, Sparkles, Trash2, Trophy, Wallet } from "lucide-react";
import { apiDelete, apiPatch, apiPost, apiPut } from "@/lib/api";
import { CATEGORIES } from "@/lib/data";
import { money, turfBookings, turfId, turfImage, turfPrice, type Booking, type NotificationItem, type Payment, type Turf } from "@/lib/types";
import { AreaPanel, BarPanel, BookingsTable, DashboardShell, IncomeView, ListState, OwnerFeeBanner, isFeePayment, useOwnerFee, NotificationsList, PaymentsTable, ProfileForm, Section, byMonth, countBy, mutate, uploadImage, useList } from "@/components/dashboard";
import { Modal, StatCard, StatusBadge } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";

const csv = (v: FormDataEntryValue | null) => String(v || "").split(",").map((s) => s.trim()).filter(Boolean);
export function OwnerDashboard({ view = "overview" }: { view?: string }) {
  const { user } = useAuth(); const isOwner = user?.role === "owner";
  const turfs = useList<Turf>(["/turfs/mine"], isOwner);
  const requests = useList<Booking>(["/bookings/owner"], isOwner);
  const payments = useList<Payment>(["/payments/owner"], isOwner);
  const notifications = useList<NotificationItem>(["/notifications"], isOwner);
  const [editing, setEditing] = useState<Turf | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false); const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const fee = useOwnerFee(isOwner);
  const revenue = payments.items.filter((p) => (p.status || "").toLowerCase() === "paid" && !isFeePayment(p)).reduce((s, p) => s + Number(p.amount || 0), 0);
  const pending = requests.items.filter((b) => (b.status || "").toLowerCase() === "pending").length;
  const openForm = (t?: Turf) => { setEditing(t || null); setImages(t?.images?.length ? t.images : t?.image ? [t.image] : []); setFormOpen(true); };
  const onFile = async (file?: File) => {
    if (!file) return; setUploading(true);
    try { const url = await uploadImage(file); setImages((prev) => [...prev, url]); toast.success("Image uploaded via ImgBB."); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed — paste an image URL instead."); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  };
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const fd = new FormData(e.currentTarget); setSaving(true);
    const urlImages = csv(fd.get("imageUrls"));
    const payload = {
      title: String(fd.get("title")), sport: String(fd.get("sport")), area: String(fd.get("area")),
      location: String(fd.get("location")), pricePerHour: Number(fd.get("pricePerHour")),
      description: String(fd.get("description") || ""), surfaceType: String(fd.get("surfaceType") || "Artificial grass"),
      indoorOutdoor: String(fd.get("indoorOutdoor") || "outdoor"),
      facilities: csv(fd.get("facilities")), rules: csv(fd.get("rules")),
      images: [...images, ...urlImages].filter((v, i, a) => a.indexOf(v) === i),
    };
    if (!payload.images.length) { toast.error("Add at least one image — upload or paste a URL."); setSaving(false); return; }
    try {
      if (editing) { try { await apiPatch(`/turfs/${turfId(editing)}`, payload); } catch { await apiPut(`/turfs/${turfId(editing)}`, payload); } toast.success("Turf updated."); }
      else { await apiPost("/turfs", payload); toast.success("Turf saved as pending. Pay this turf's ৳100,000 publish fee from My turfs — then an admin approves it to publish."); }
      setFormOpen(false); turfs.reload();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not save turf."); }
    finally { setSaving(false); }
  };
  const remove = (t: Turf) => { if (window.confirm(`Delete "${t.title}"? This cannot be undone.`))
    mutate("Turf deleted.", () => apiDelete(`/turfs/${turfId(t)}`), turfs.reload); };
  const decide = (b: Booking, status: string, label: string) => mutate(label, async () => {
    try { await apiPatch(`/bookings/${b.id || b._id}/status`, { status }); }
    catch { await apiPatch(`/bookings/${b.id || b._id}/${status}`, {}); }
  }, requests.reload);

  return <DashboardShell role="owner" title={view === "overview" ? "Owner dashboard" : view.charAt(0).toUpperCase() + view.slice(1)} sub="Open each task from the sidebar — every page has one job.">
    {view === "overview" && <Section id="overview" title="Overview" action={<button onClick={() => openForm()} className="btn-primary !py-2.5 text-sm"><Plus size={15} /> Add turf</button>}>
      <div className="mb-6"><OwnerFeeBanner /></div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Trophy size={22} />} label="My turfs" value={turfs.items.length} />
        <StatCard icon={<CalendarCheck2 size={22} />} label="Booking requests" value={requests.items.length} hint={`${pending} pending`} />
        <StatCard icon={<Wallet size={22} />} label="Verified revenue" value={money(revenue)} />
        <StatCard icon={<Wallet size={22} />} label="Net earnings (90%)" value={money(revenue - Math.round(revenue * 0.10))} hint={`Admin commission 10%: ${money(Math.round(revenue * 0.10))}`} />
        <StatCard icon={<Wallet size={22} />} label="Turf publish fees due" value={money(fee?.dueAmount ?? 0)} hint={`${fee?.paidTurfCount ?? 0}/${fee?.turfCount ?? turfs.items.length} turfs paid · ৳100,000 per turf`} />
        <StatCard icon={<CalendarCheck2 size={22} />} label="Total turf bookings" value={turfs.items.reduce((s, t) => s + turfBookings(t), 0).toLocaleString()} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <AreaPanel title="Revenue by month (৳)" data={byMonth(payments.items, (p) => Number(p.amount || 0))} />
        <BarPanel title="Requests by status" data={countBy(requests.items, (b) => b.status || "pending")} />
      </div>
    </Section>}
    {view === "turfs" && <Section id="turfs" title="My turfs" action={<button onClick={() => openForm()} className="btn-ghost !py-2.5 text-sm"><Plus size={15} /> New turf</button>}>
      <div className="mb-6"><OwnerFeeBanner /></div>
      <ListState loading={turfs.loading} error={turfs.error} empty="No turfs yet — add your first ground" onRetry={turfs.reload}>
        {turfs.items.length > 0 && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{turfs.items.map((t) => (
          <article key={turfId(t)} className="card shine group overflow-hidden">
            <div className="relative h-48 overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={turfImage(t)} alt={t.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute left-3 top-3"><StatusBadge status={t.status || "pending"} /></span></div>
            <div className="relative p-6"><h3 className="break-words text-lg font-black leading-snug tracking-tight">{t.title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-emerald-100/70">{t.area || t.location} · {money(turfPrice(t))}/hour · {turfBookings(t)} bookings</p>
              <p className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-black ${t.turfFee?.paid ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300"}`}>
                {t.turfFee?.paid ? "Publish fee paid ৳100,000" : "Publish fee due ৳100,000"}</p>
              {!t.turfFee?.paid && <Link href={`/payment/owner-fee?turfId=${turfId(t)}`}
                className="btn-primary mt-3 w-full !py-2.5 text-sm"><Wallet size={15} /> Pay fee {money(100000)}</Link>}
              <div className="mt-4 flex gap-2">
                <button onClick={() => openForm(t)} className="btn-ghost flex-1 !py-2 text-sm"><Pencil size={14} /> Edit</button>
                <button onClick={() => remove(t)} className="rounded-full bg-rose-100 px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-200 dark:bg-rose-400/15 dark:text-rose-300"><Trash2 size={14} className="inline" /> Delete</button>
              </div></div>
          </article>))}</div>}
      </ListState>
    </Section>}
    {view === "requests" && <Section id="requests" title="Booking requests">
      <ListState loading={requests.loading} error={requests.error} empty="No booking requests yet" onRetry={requests.reload}>
        {requests.items.length > 0 && <BookingsTable bookings={requests.items} actions={(b) => {
          const s = (b.status || "").toLowerCase();
          return <>
            {s === "pending" && <><button onClick={() => decide(b, "approved", "Booking approved.")} className="rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">Approve</button>
              <button onClick={() => decide(b, "rejected", "Booking rejected; slot released.")} className="rounded-full bg-rose-100 px-3.5 py-1.5 text-xs font-bold text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">Reject</button></>}
            {["approved", "confirmed", "paid"].includes(s) && <button onClick={() => decide(b, "completed", "Match marked completed.")} className="rounded-full bg-teal-100 px-3.5 py-1.5 text-xs font-bold text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">Complete</button>}
          </>;
        }} />}
      </ListState>
    </Section>}
    {view === "payments" && <Section id="payments" title="Payments">
      <ListState loading={payments.loading} error={payments.error} empty="No payments yet" onRetry={payments.reload}>
        {payments.items.length > 0 && <PaymentsTable payments={payments.items} role="owner" />}</ListState>
    </Section>}
    {view === "income" && <Section id="income" title="My income">
      <ListState loading={payments.loading} error={payments.error} empty="No payments yet" onRetry={payments.reload}>
        <IncomeView payments={payments.items} role="owner" turfCount={turfs.items.length} /></ListState>
    </Section>}
    {view === "notifications" && <Section id="notifications" title="Notifications">
      <ListState loading={notifications.loading} error={notifications.error} empty="No notifications" onRetry={notifications.reload}>
        {notifications.items.length > 0 && <NotificationsList items={notifications.items} reload={notifications.reload} />}</ListState>
    </Section>}
    {view === "profile" && <Section id="profile" title="Profile"><ProfileForm /></Section>}

    <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? "Edit turf" : "Add a new turf"} size="xl"
      eyebrow="Owner studio" icon={<Sparkles size={22} />}
      subtitle={editing ? "Update your ground — changes go live for players right away." : "List your ground on TurfNest. It stays pending until your ৳100,000 platform fee is paid and the admin approves it."}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <p className="flex items-center gap-2.5 sm:col-span-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-nest-100 text-nest-700 ring-1 ring-nest-300/50 dark:bg-white/8 dark:text-nest-200"><Trophy size={15} /></span>
          <span className="text-sm font-black uppercase tracking-[.16em]">Ground basics</span><span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-nest-400/60 to-transparent" /></p>
        <div className="sm:col-span-2"><label className="label" htmlFor="t-title">Turf title</label>
          <input id="t-title" name="title" required defaultValue={editing?.title || ""} className="input !py-3.5" placeholder="Emerald Arena — Mirpur" /></div>
        <div><label className="label" htmlFor="t-sport">Sport</label>
          <select id="t-sport" name="sport" defaultValue={editing?.sport || "football"} className="input !py-3.5">
            {CATEGORIES.map((c) => <option key={c.sport} value={c.sport}>{c.name}</option>)}</select></div>
        <div><label className="label" htmlFor="t-price">Price per hour (৳)</label>
          <input id="t-price" name="pricePerHour" type="number" min={100} required defaultValue={editing ? turfPrice(editing) : 1500} className="input !py-3.5" /></div>
        <p className="mt-2 flex items-center gap-2.5 sm:col-span-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-nest-100 text-nest-700 ring-1 ring-nest-300/50 dark:bg-white/8 dark:text-nest-200"><MapPinned size={15} /></span>
          <span className="text-sm font-black uppercase tracking-[.16em]">Location & surface</span><span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-nest-400/60 to-transparent" /></p>
        <div><label className="label" htmlFor="t-area">Area</label><input id="t-area" name="area" required defaultValue={editing?.area || ""} className="input !py-3.5" placeholder="Mirpur" /></div>
        <div><label className="label" htmlFor="t-location">Full location</label><input id="t-location" name="location" required defaultValue={editing?.location || ""} className="input !py-3.5" placeholder="Mirpur 10, Dhaka" /></div>
        <div><label className="label" htmlFor="t-surface">Surface</label><input id="t-surface" name="surfaceType" defaultValue={editing?.surfaceType || editing?.surface_type || "Artificial grass"} className="input !py-3.5" /></div>
        <div><label className="label" htmlFor="t-io">Indoor / outdoor</label>
          <select id="t-io" name="indoorOutdoor" defaultValue={editing?.indoorOutdoor || editing?.indoor_outdoor || "outdoor"} className="input !py-3.5">
            <option value="outdoor">Outdoor</option><option value="indoor">Indoor</option></select></div>
        <p className="mt-2 flex items-center gap-2.5 sm:col-span-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-nest-100 text-nest-700 ring-1 ring-nest-300/50 dark:bg-white/8 dark:text-nest-200"><Sparkles size={15} /></span>
          <span className="text-sm font-black uppercase tracking-[.16em]">Story, facilities & photos</span><span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-nest-400/60 to-transparent" /></p>
        <div className="sm:col-span-2"><label className="label" htmlFor="t-desc">Description</label>
          <textarea id="t-desc" name="description" rows={3} defaultValue={editing?.description || ""} className="input !py-3.5" placeholder="What makes this ground special?" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="t-fac">Facilities (comma separated)</label>
          <input id="t-fac" name="facilities" defaultValue={editing?.facilities?.join(", ") || "Floodlights, Showers, Parking"} className="input !py-3.5" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="t-rules">Rules (comma separated)</label>
          <input id="t-rules" name="rules" defaultValue={Array.isArray(editing?.rules) ? editing.rules.join(", ") : editing?.rules || ""} className="input !py-3.5" placeholder="Turf shoes only, Arrive 10 minutes early" /></div>
        <div className="sm:col-span-2">
          <span className="label">Images</span>
          {images.length > 0 && <div className="mb-3 flex flex-wrap gap-2">{images.map((src) => (
            <span key={src} className="relative">{/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-24 w-36 rounded-2xl object-cover shadow-lg ring-1 ring-nest-200/70 transition hover:scale-[1.03] dark:ring-white/10" />
              <button type="button" aria-label="Remove image" onClick={() => setImages(images.filter((i) => i !== src))}
                className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1.5 text-white shadow-lg transition hover:scale-110 hover:bg-rose-600"><Trash2 size={12} /></button></span>))}</div>}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="btn-ghost !py-2.5 text-sm">
              {uploading ? <Loader2 className="animate-spin" size={15} /> : <ImagePlus size={15} />} Upload via ImgBB</button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Upload turf image"
              onChange={(e) => onFile(e.target.files?.[0])} />
            <span className="text-xs text-slate-500">JPG/PNG/WebP, max 5 MB — uploaded through the API.</span>
          </div>
          <input name="imageUrls" className="input mt-3 !py-3.5" placeholder="…or paste image URL(s), comma separated" aria-label="Image URLs" />
        </div>
        <button disabled={saving} className="btn-primary mt-2 !py-4 text-base sm:col-span-2">{saving && <Loader2 className="animate-spin" size={16} />} {editing ? "Save changes" : "Submit for approval"}</button>
      </form>
    </Modal>
  </DashboardShell>;
}

