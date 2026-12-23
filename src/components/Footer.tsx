import Link from "next/link";
import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "./Navbar";
import { ADMIN_INFO } from "@/lib/data";

const EXPLORE = [["All turfs", "/turfs"], ["About us", "/about"], ["Blog", "/blog"], ["Contact", "/contact"], ["Help & Support", "/help"]] as const;
const ACCOUNT = [["Login", "/login"], ["Register", "/register"], ["Dashboard", "/dashboard"], ["Privacy policy", "/privacy"], ["Terms of service", "/terms"]] as const;
const SOCIAL = [[Facebook, "https://www.facebook.com/ahsanramin25", "Facebook"], [Instagram, "https://www.instagram.com/ahsanramin25", "Instagram"], [Linkedin, "https://www.linkedin.com/in/ahsan-labib-ramin", "LinkedIn"]] as const;

export default function Footer() {
  return <footer className="footer-3d grad-bg relative mt-24 overflow-hidden text-emerald-50">
    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-lime-300 to-transparent shadow-[0_0_24px_rgba(183,243,74,.8)]" />
    <div aria-hidden="true" className="footer-pitch" />
    <div aria-hidden="true" className="footer-ring -left-28 top-10 h-72 w-72" />
    <div aria-hidden="true" className="footer-ring -right-24 bottom-16 h-96 w-96" />
    <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-lime-300/15 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-emerald-300/10 blur-3xl" />
    <div aria-hidden="true" className="footer-watermark">TurfNest</div>

    <div className="relative mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      {/* CTA band */}
      <div className="footer-card shine mb-10 flex flex-col items-start justify-between gap-5 overflow-hidden rounded-[2.2rem] p-6 sm:p-8 lg:flex-row lg:items-center">
        <div className="relative">
          <span className="chip"><Sparkles size={13} /> Book. Play. Repeat.</span>
          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your next match starts <span className="grad-text">with one slot.</span></h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-emerald-100/85"><ShieldCheck size={16} className="shrink-0 text-nest-200" /> Free slots up front · server-verified payment · no double bookings</p>
        </div>
        <Link href="/turfs" className="btn-primary relative shrink-0 !px-7 !py-3.5">Browse turfs <ArrowUpRight size={18} /></Link>
      </div>

      <div className="grid gap-5 pb-36 md:grid-cols-2 lg:grid-cols-4">
        <div className="footer-card rounded-[2rem] p-6">
          <Logo large tone="light" />
          <p className="mt-4 text-sm leading-relaxed text-emerald-100/85">Book turfs and courts across Bangladesh. Free slots shown up front, payments checked on the server, no double bookings.</p>
          <div className="mt-5 flex gap-2.5">{SOCIAL.map(([Icon, href, label]) => <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="social-3d rounded-2xl bg-white/10 p-3 hover:bg-nest-200 hover:text-nest-900"><Icon size={18} /></a>)}</div>
        </div>

        <nav aria-label="Explore" className="footer-card rounded-[2rem] p-6">
          <h3 className="text-sm font-black uppercase tracking-[.22em] text-nest-200">Explore</h3>
          <ul className="mt-5 space-y-3 text-sm font-semibold text-emerald-100/90">
            {EXPLORE.map(([l, h]) => <li key={h}><Link className="footer-link" href={h}>{l}</Link></li>)}
          </ul>
        </nav>

        <nav aria-label="Account" className="footer-card rounded-[2rem] p-6">
          <h3 className="text-sm font-black uppercase tracking-[.22em] text-nest-200">Account</h3>
          <ul className="mt-5 space-y-3 text-sm font-semibold text-emerald-100/90">
            {ACCOUNT.map(([l, h]) => <li key={h}><Link className="footer-link" href={h}>{l}</Link></li>)}
          </ul>
        </nav>

        <div className="footer-card rounded-[2rem] p-6">
          <h3 className="text-sm font-black uppercase tracking-[.22em] text-nest-200">Get in touch</h3>
          <ul className="mt-5 space-y-4 text-sm font-semibold text-emerald-100/90">
            <li className="flex gap-3"><span className="social-3d rounded-xl bg-white/10 p-2"><MapPin size={16} className="text-nest-200" /></span><span className="pt-1.5">Dhaka, Bangladesh</span></li>
            <li className="flex gap-3"><span className="social-3d rounded-xl bg-white/10 p-2"><Mail size={16} className="text-nest-200" /></span><a href={`mailto:${ADMIN_INFO.email}`} className="footer-link break-all pt-1.5">{ADMIN_INFO.email}</a></li>
            <li className="flex gap-3"><span className="social-3d rounded-xl bg-white/10 p-2"><Phone size={16} className="text-nest-200" /></span><a href={`tel:${ADMIN_INFO.phone}`} className="footer-link pt-1.5">{ADMIN_INFO.phone}</a></li>
          </ul>
        </div>
      </div>
    </div>

    <div className="relative border-t border-white/10 bg-black/25 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-sm text-emerald-100/75 sm:px-6 md:flex-row md:text-left">
        <p>© {new Date().getFullYear()} <strong className="text-white">TurfNest</strong> · Book. Play. Repeat.</p>
        <p>Crafted by <strong className="text-nest-200">{ADMIN_INFO.name}</strong></p>
      </div>
    </div>
  </footer>;
}
