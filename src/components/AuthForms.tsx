"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { BadgeCheck, CalendarCheck2, Eye, EyeOff, Loader2, ShieldCheck, UserRound } from "lucide-react";
import { Logo } from "./Navbar";
import { apiPost } from "@/lib/api";
import type { Role, User } from "@/lib/types";
import { dashboardPath, useAuth } from "./AuthProvider";

export function extractSession(data: unknown, raw: Record<string, unknown>): { token: string; user: User } {
  const d = (data || {}) as Record<string, unknown>;
  const token = String(d.token || d.accessToken || raw.token || "");
  const user = (d.user || raw.user || d) as User;
  if (!token || !user?.email) throw new Error("Unexpected response from the server. Please try again.");
  return { token, user: { ...user, id: String(user.id || user._id || "") } };
}
export function GoogleButton() {
  const start = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || clientId.includes("your-google")) { toast.error("Google login is not configured yet (NEXT_PUBLIC_GOOGLE_CLIENT_ID)."); return; }
    const redirectUri = `${window.location.origin}/auth/google/callback`;
    const q = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: "openid email profile", access_type: "offline", prompt: "select_account" });
    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${q.toString()}`;
  };
  return <button type="button" onClick={start} className="btn-ghost w-full">
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
    Continue with Google</button>;
}
function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return <section className="premium-section relative overflow-hidden px-4 py-12 sm:px-6 sm:py-16">
    <div className="orb -left-20 top-10 h-72 w-72 bg-nest-300/35" /><div className="orb -right-16 bottom-0 h-80 w-80 bg-lime-300/25" />
    <div className="auth-shell-3d gradient-frame fade-up relative mx-auto max-w-5xl">
      <div className="card grid overflow-hidden lg:grid-cols-[.92fr_1.08fr]">
        <aside className="auth-visual pitch-lines relative overflow-hidden p-8 text-white sm:p-11">
          <div className="relative flex h-full min-h-[320px] flex-col">
            <div className="w-fit rounded-[1.7rem] bg-white p-2 shadow-2xl"><Logo large /></div>
            <span className="mt-10 w-fit rounded-full border border-white/18 bg-white/10 px-4 py-1.5 text-xs font-black uppercase tracking-[.2em] text-nest-100 backdrop-blur">Book · Play · Repeat</span>
            <h2 className="mt-5 text-4xl font-black leading-[1.02] tracking-[-.04em] sm:text-5xl">Your next match starts in the nest.</h2>
            <p className="mt-4 max-w-md leading-relaxed text-emerald-50/86">Real grounds, live slots and server-verified payments — for players, owners and the admin.</p>
            <ul className="mt-auto space-y-3 pt-10 text-sm font-bold">
              {[[CalendarCheck2, "Live slot availability"], [ShieldCheck, "No double bookings"], [BadgeCheck, "Admin-approved turfs"]].map(([Icon, label]) => {
                const I = Icon as typeof CalendarCheck2;
                return <li key={label as string} className="auth-perk flex items-center gap-3 rounded-2xl border border-white/14 bg-white/10 px-4 py-3 backdrop-blur-xl"><I size={18} className="text-nest-200" />{label as string}</li>;
              })}
            </ul>
          </div>
        </aside>
        <div className="relative p-8 sm:p-11">
          <span className="chip">Secure account</span>
          <h1 className="mt-4 text-4xl font-black tracking-[-.035em]">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-emerald-100/70">{sub}</p>
          {children}
        </div>
      </div>
    </div></section>;
}
export function LoginForm() {
  const { login } = useAuth(); const router = useRouter(); const params = useSearchParams();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [show, setShow] = useState(false); const [busy, setBusy] = useState("");
  const next = params.get("next") || "";
  const doLogin = async (em: string, pw: string, label: string) => {
    setBusy(label);
    try {
      const r = await apiPost("/auth/login", { email: em, password: pw });
      const { token, user } = extractSession(r.data, r.raw as Record<string, unknown>);
      login(token, user);
      toast.success(`Welcome back, ${user.name}!`);
      router.push(next && next.startsWith("/") ? next : dashboardPath(user.role));
    } catch (e) { toast.error(e instanceof Error ? e.message : "Login failed."); }
    finally { setBusy(""); }
  };
  return <Shell title="Welcome back" sub="Login to book slots, manage turfs and track payments.">
    <form onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); doLogin(String(fd.get("email") || email).trim().toLowerCase(), String(fd.get("password") || password), "login"); }} className="mt-7 space-y-4">
      <div><label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@example.com" autoComplete="email" /></div>
      <div><label className="label" htmlFor="password">Password</label>
        <div className="relative"><input id="password" name="password" type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="input !pr-12" placeholder="Your password" autoComplete="current-password" />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></div>
      <button disabled={!!busy} className="btn-primary w-full">{busy === "login" && <Loader2 className="animate-spin" size={17} />} Login</button>
    </form>
    <div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />or<span className="h-px flex-1 bg-slate-200 dark:bg-white/10" /></div>
    <GoogleButton />
    <p className="mt-6 text-center text-sm text-slate-600 dark:text-emerald-100/70">New to TurfNest? <Link href="/register" className="font-bold text-nest-700 dark:text-nest-200">Create an account</Link></p>
  </Shell>;
}
export function RegisterForm() {
  const { login } = useAuth(); const router = useRouter();
  const [role, setRole] = useState<"player" | "owner">("player");
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") || "");
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) { toast.error("Password needs 8+ characters with upper, lower and a number."); return; }
    setBusy(true);
    try {
      const r = await apiPost("/auth/register", { name: String(fd.get("name")), email: String(fd.get("email")), phone: String(fd.get("phone") || ""), password, role });
      try { const { token, user } = extractSession(r.data, r.raw as Record<string, unknown>); login(token, user);
        toast.success("Account created — welcome to TurfNest!"); router.push(dashboardPath(user.role));
      } catch { toast.success("Account created. Please login."); router.push("/login"); }
    } catch (err) { toast.error(err instanceof Error ? err.message : "Registration failed."); }
    finally { setBusy(false); }
  };
  const roleCard = (value: "player" | "owner", title: string, desc: string) => (
    <button type="button" onClick={() => setRole(value)} aria-pressed={role === value}
      className={`role-card-3d shine relative overflow-hidden rounded-[1.7rem] p-5 text-left ring-2 transition duration-300 hover:-translate-y-1 ${role === value ? "bg-gradient-to-br from-nest-50 to-lime-50 shadow-xl ring-nest-500 dark:from-nest-200/12 dark:to-lime-300/8" : "bg-white/55 ring-emerald-900/10 hover:ring-nest-300 dark:bg-white/4 dark:ring-white/10"}`}>
      <UserRound size={20} className="text-nest-600 dark:text-nest-300" />
      <span className="mt-2 block font-black">{title}</span><span className="mt-0.5 block text-xs text-slate-600 dark:text-emerald-100/65">{desc}</span></button>);
  return <Shell title="Join the nest" sub="Create your account as a player or a turf owner. Admin accounts are seeded by the platform.">
    <form onSubmit={submit} className="mt-7 space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {roleCard("player", "Player", "Book turfs & courts, review grounds")}
        {roleCard("owner", "Turf Owner", "List grounds, approve bookings")}
      </div>
      <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required className="input" placeholder="Your name" autoComplete="name" /></div>
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" placeholder="you@example.com" autoComplete="email" /></div>
      <div><label className="label" htmlFor="phone">Phone (optional)</label><input id="phone" name="phone" className="input" placeholder="01XXXXXXXXX" autoComplete="tel" /></div>
      <div><label className="label" htmlFor="password">Password</label>
        <div className="relative"><input id="password" name="password" type={show ? "text" : "password"} required className="input !pr-12" placeholder="8+ chars, upper, lower, number" autoComplete="new-password" />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></div>
      <button disabled={busy} className="btn-primary w-full">{busy && <Loader2 className="animate-spin" size={17} />} Create {role} account</button>
    </form>
    <div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />or<span className="h-px flex-1 bg-slate-200 dark:bg-white/10" /></div>
    <GoogleButton />
    <p className="mt-6 text-center text-sm text-slate-600 dark:text-emerald-100/70">Already have an account? <Link href="/login" className="font-bold text-nest-700 dark:text-nest-200">Login</Link></p>
  </Shell>;
}
export type { Role };
