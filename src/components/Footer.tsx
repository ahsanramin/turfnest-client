import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Navbar";
import { ADMIN_INFO } from "@/lib/data";
export default function Footer() {
  return <footer className="grad-bg mt-24 text-emerald-50">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
      <div><div className="[&_span]:!text-white"><Logo /></div>
        <p className="mt-4 text-sm leading-relaxed text-emerald-100/80">Book turfs and courts across Bangladesh. Free slots shown up front, payments checked on the server, no double bookings.</p>
        <div className="mt-5 flex gap-2">{([[Facebook, "https://www.facebook.com/ahsanramin25", "Facebook"], [Instagram, "https://www.instagram.com/ahsanramin25", "Instagram"], [Linkedin, "https://www.linkedin.com/in/ahsan-labib-ramin", "LinkedIn"]] as const).map(([Icon, href, label]) => <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="rounded-full bg-white/10 p-2.5 transition hover:-translate-y-1 hover:bg-nest-200 hover:text-nest-900"><Icon size={17} /></a>)}</div></div>
      <nav aria-label="Explore"><h3 className="font-black">Explore</h3><ul className="mt-4 space-y-2.5 text-sm text-emerald-100/85">
        {[["All turfs", "/turfs"], ["About us", "/about"], ["Blog", "/blog"], ["Contact", "/contact"], ["Help & Support", "/help"]].map(([l, h]) => <li key={h}><Link className="hover:text-nest-200" href={h}>{l}</Link></li>)}</ul></nav>
      <nav aria-label="Account"><h3 className="font-black">Account</h3><ul className="mt-4 space-y-2.5 text-sm text-emerald-100/85">
        {[["Login", "/login"], ["Register", "/register"], ["Dashboard", "/dashboard"], ["Privacy policy", "/privacy"], ["Terms of service", "/terms"]].map(([l, h]) => <li key={h}><Link className="hover:text-nest-200" href={h}>{l}</Link></li>)}</ul></nav>
      <div><h3 className="font-black">Get in touch</h3><ul className="mt-4 space-y-3 text-sm text-emerald-100/85">
        <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-nest-200" /> Dhaka, Bangladesh</li>
        <li className="flex gap-2"><Mail size={16} className="mt-0.5 shrink-0 text-nest-200" /> <a href={`mailto:${ADMIN_INFO.email}`} className="hover:text-nest-200">{ADMIN_INFO.email}</a></li>
        <li className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-nest-200" /> {ADMIN_INFO.phone}</li></ul></div>
    </div>
    <div className="border-t border-white/10 py-5 text-center text-sm text-emerald-100/70">© {new Date().getFullYear()} TurfNest · Crafted by {ADMIN_INFO.name} · Book. Play. Repeat.</div>
  </footer>;
}
