"use client";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { Clock3, Mail, MapPin, Phone, Send } from "lucide-react";
import { ADMIN_INFO } from "@/lib/data";
import { PageHero } from "@/components/StaticPage";
import { Tilt } from "@/components/ui";
export default function ContactPage() {
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); const subject = encodeURIComponent(`TurfNest message from ${String(fd.get("name") || "")}`); const body = encodeURIComponent(`${String(fd.get("message") || "")}\n\nFrom: ${String(fd.get("email") || "")}`); toast.success("Opening your email app to send the message."); window.location.href = `mailto:${ADMIN_INFO.email}?subject=${subject}&body=${body}`; };
  const cards = [[MapPin, "Visit", "Dhaka, Bangladesh"], [Mail, "Email", ADMIN_INFO.email], [Phone, "Call / WhatsApp", ADMIN_INFO.phone], [Clock3, "Support hours", "Every day, 9 AM – 10 PM"]];
  return <><PageHero eyebrow="Contact" title={<>Talk to <span className="grad-text">the nest</span></>} sub="Booking help, owner onboarding, or partnership ideas — we answer fast." />
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([Icon, t, d]) => { const I = Icon as typeof MapPin; return (
        <Tilt key={t as string} className="h-full"><div className="card h-full p-6 text-center">
          <span className="grad-bg mx-auto grid h-13 w-13 place-items-center rounded-2xl p-3.5 text-nest-200 shadow-lg"><I size={22} /></span>
          <h2 className="mt-4 font-black">{t as string}</h2><p className="mt-1 break-words text-sm text-slate-600 dark:text-emerald-100/70">{d as string}</p></div></Tilt>); })}
      </div>
      <form onSubmit={submit} className="card mx-auto mt-10 max-w-3xl p-8 sm:p-10">
        <h2 className="text-2xl font-black">Send a message</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">Your name</label><input id="name" name="name" required className="input" placeholder="Full name" /></div>
          <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" placeholder="you@example.com" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="subject">Subject</label>
            <select id="subject" className="input"><option>Booking help</option><option>List my turf</option><option>Payment issue</option><option>Partnership</option><option>Other</option></select></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="message">Message</label><textarea id="message" name="message" required rows={5} className="input" placeholder="How can we help?" /></div>
        </div>
        <button className="btn-primary mt-6 w-full">Send message <Send size={16} /></button>
      </form>
    </section></>;
}
