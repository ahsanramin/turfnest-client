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
  return <button onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} className="nav-icon-3d rounded-full border border-emerald-900/10 bg-white/80 p-2.5 dark:border-white/15 dark:bg-white/10">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>;
}
export function Logo({ large = false, tone = "auto" }: { large?: boolean; tone?: "auto" | "light" }) {
  return <Link href="/" className="logo-3d group relative inline-flex shrink-0 items-center gap-3" aria-label="TurfNest home">
    {/* Premium emerald glow behind the brand mark */}
    <span aria-hidden="true" className={`absolute inset-0 rounded-[1.4rem] bg-gradient-to-r from-emerald-400/50 via-lime-300/40 to-emerald-600/50 blur-md transition duration-500 group-hover:opacity-100 ${large ? "opacity-80" : "opacity-45"}`} />
    {/* Gradient ring frame */}
    <span className="relative block shrink-0 rounded-[1.35rem] bg-gradient-to-br from-lime-300 via-emerald-500 to-emerald-900 p-[2px] shadow-xl shadow-emerald-950/30 transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-2xl group-hover:shadow-emerald-900/40">
      <span className="relative block overflow-hidden rounded-[1.25rem] bg-white px-2.5 py-1.5">
        <Image src="/turfnest-logo.webp" alt="TurfNest — Book. Play. Repeat." width={1000} height={652} priority={!large} className={`${large ? "h-20 sm:h-24" : "h-11 sm:h-12"} w-auto object-contain transition duration-500 group-hover:scale-[1.04]`} />
        {/* Glass shine sweep on hover */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-[130%] bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[130%]" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-1 h-px bg-gradient-to-r from-transparent via-emerald-300/80 to-transparent" />
      </span>
    </span>
    <span className="logo-name relative leading-none">
      <span className={`block font-black tracking-[-.045em] ${large ? "text-4xl sm:text-5xl" : "text-[1.65rem] sm:text-3xl"}`}>
        <span className={tone === "light" ? "text-white" : "text-[#062d4d] dark:text-white"}>Turf</span><span className="bg-gradient-to-r from-nest-600 to-lime-400 bg-clip-text text-transparent dark:from-nest-300 dark:to-lime-300">Nest</span>
      </span>
      <span className={`mt-1 block font-black uppercase ${tone === "light" ? "text-nest-100/90" : "text-nest-700/80 dark:text-nest-200/85"} ${large ? "text-[11px] tracking-[.34em]" : "text-[8px] tracking-[.3em] sm:text-[9px]"}`}>Book · Play · Repeat</span>
    </span>
  </Link>;
}
export default function Navbar() {
  const { user, logout } = useAuth(); const pathname = usePathname(); const router = useRouter();
  const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 12); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => setOpen(false), [pathname]);
  return <header className={`nav-shell sticky top-2 z-50 px-2 pt-1 transition-all sm:top-3 sm:px-4 ${scrolled ? "nav-scrolled" : ""}`}>
    <nav className="nav-bar mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-[1.9rem] px-3 py-2.5 sm:gap-3 sm:px-5" aria-label="Main">
      <Logo />
      <div className="hidden items-center gap-1 lg:flex">{LINKS.map(([label, href]) => (
        <Link key={href} href={href} className={`nav-link-3d rounded-full px-4 py-2 text-sm font-bold hover:bg-white/85 dark:hover:bg-white/10 ${pathname === href ? "nav-link-active" : ""}`} aria-current={pathname === href ? "page" : undefined}>{label}</Link>))}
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
        <button onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open} className="nav-icon-3d rounded-full border border-emerald-900/10 bg-white/80 p-2.5 dark:border-white/15 dark:bg-white/10 lg:hidden">{open ? <X size={19} /> : <Menu size={19} />}</button>
      </div>
    </nav>
    {open && <div className="mobile-menu-3d nav-bar mx-auto mt-2 max-w-7xl rounded-[1.9rem] p-3 lg:hidden">{LINKS.map(([label, href]) => (
      <Link key={href} href={href} className={`nav-link-3d block rounded-2xl px-4 py-3 font-bold hover:bg-white/85 dark:hover:bg-white/10 ${pathname === href ? "nav-link-active" : ""}`}>{label}</Link>))}
      {!user && <Link href="/login" className="nav-link-3d block rounded-2xl px-4 py-3 font-bold hover:bg-white/85 dark:hover:bg-white/10">Login</Link>}
      {user && <Link href={dashboardPath(user.role)} className="nav-link-3d block rounded-2xl px-4 py-3 font-bold hover:bg-white/85 dark:hover:bg-white/10">Dashboard ({user.name})</Link>}
    </div>}
  </header>;
}
