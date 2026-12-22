"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, Moon, Sun, Trophy, X } from "lucide-react";
import { dashboardPath, useAuth } from "./AuthProvider";

const LINKS = [["Home", "/"], ["Turfs", "/turfs"], ["About", "/about"], ["Blog", "/blog"], ["Contact", "/contact"], ["Help", "/help"]] as const;

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  const toggle = () => {
    const next = !dark; setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("turfnest-theme", next ? "dark" : "light");
  };
  return <button onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} className="rounded-full border border-emerald-900/10 bg-white/70 p-2.5 transition hover:rotate-12 dark:border-white/15 dark:bg-white/5">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>;
}
export function Logo() {
  return <Link href="/" className="flex items-center gap-2.5" aria-label="TurfNest home">
    <span className="grad-bg grid h-11 w-11 place-items-center rounded-2xl text-nest-200 shadow-lg shadow-emerald-900/30"><Trophy size={22} /></span>
    <span className="text-xl font-black tracking-tight">Turf<span className="grad-text">Nest</span><span className="block text-[10px] font-bold uppercase tracking-[.22em] text-slate-500 dark:text-emerald-100/60">Book · Play · Repeat</span></span>
  </Link>;
}
export default function Navbar() {
  const { user, logout } = useAuth(); const pathname = usePathname(); const router = useRouter();
  const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 12); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => setOpen(false), [pathname]);
  return <header className={`sticky top-0 z-50 transition-all ${scrolled ? "glass !rounded-none shadow-lg" : "bg-transparent"}`}>
    <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6" aria-label="Main">
      <Logo />
      <div className="hidden items-center gap-1 lg:flex">{LINKS.map(([label, href]) => (
        <Link key={href} href={href} className={`rounded-full px-4 py-2 text-sm font-semibold transition hover:bg-nest-100 dark:hover:bg-white/10 ${pathname === href ? "bg-nest-100 text-nest-800 dark:bg-nest-200/15 dark:text-nest-200" : ""}`}>{label}</Link>))}
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {user ? <>
          <Link href={dashboardPath(user.role)} className="btn-primary hidden !px-5 !py-2.5 text-sm sm:inline-flex"><LayoutDashboard size={16} /> Dashboard</Link>
          <button onClick={() => { logout(); router.push("/"); }} className="btn-ghost !px-4 !py-2.5 text-sm" aria-label="Log out"><LogOut size={16} /><span className="hidden sm:inline">Logout</span></button>
        </> : <>
          <Link href="/login" className="btn-ghost hidden !px-5 !py-2.5 text-sm sm:inline-flex">Login</Link>
          <Link href="/register" className="btn-primary !px-5 !py-2.5 text-sm">Get started</Link>
        </>}
        <button onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open} className="rounded-full border border-emerald-900/10 p-2.5 dark:border-white/15 lg:hidden">{open ? <X size={19} /> : <Menu size={19} />}</button>
      </div>
    </nav>
    {open && <div className="glass mx-4 mb-4 rounded-3xl p-3 lg:hidden">{LINKS.map(([label, href]) => (
      <Link key={href} href={href} className="block rounded-2xl px-4 py-3 font-semibold hover:bg-nest-100 dark:hover:bg-white/10">{label}</Link>))}
      {!user && <Link href="/login" className="block rounded-2xl px-4 py-3 font-semibold hover:bg-nest-100 dark:hover:bg-white/10">Login</Link>}
      {user && <Link href={dashboardPath(user.role)} className="block rounded-2xl px-4 py-3 font-semibold hover:bg-nest-100 dark:hover:bg-white/10">Dashboard ({user.name})</Link>}
    </div>}
  </header>;
}
