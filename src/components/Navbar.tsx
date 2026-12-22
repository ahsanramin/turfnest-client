"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, Moon, Sun, X } from "lucide-react";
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
export function Logo({ large = false }: { large?: boolean }) {
  return <Link href="/" className="group relative inline-flex shrink-0 items-center" aria-label="TurfNest home">
    {/* Premium emerald glow behind the brand mark */}
    <span aria-hidden="true" className={`absolute inset-0 rounded-[1.4rem] bg-gradient-to-r from-emerald-400/50 via-lime-300/40 to-emerald-600/50 blur-md transition duration-500 group-hover:opacity-100 ${large ? "opacity-80" : "opacity-45"}`} />
    {/* Gradient ring frame */}
    <span className="relative block rounded-[1.35rem] bg-gradient-to-br from-lime-300 via-emerald-500 to-emerald-900 p-[2px] shadow-xl shadow-emerald-950/30 transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-2xl group-hover:shadow-emerald-900/40">
      <span className="relative block overflow-hidden rounded-[1.25rem] bg-white px-2.5 py-1.5">
        <Image src="/turfnest-logo.webp" alt="TurfNest — Book. Play. Repeat." width={1000} height={652} priority={!large} className={`${large ? "h-24 sm:h-28" : "h-14 sm:h-16"} w-auto object-contain transition duration-500 group-hover:scale-[1.04]`} />
        {/* Glass shine sweep on hover */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-[130%] bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[130%]" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-1 h-px bg-gradient-to-r from-transparent via-emerald-300/80 to-transparent" />
      </span>
    </span>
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
