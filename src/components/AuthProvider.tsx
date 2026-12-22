"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { TOKEN_KEY, USER_KEY } from "@/lib/api";
import type { Role, User } from "@/lib/types";

interface AuthCtx { user: User | null; loading: boolean; login: (token: string, user: User) => void; logout: () => void; setUser: (u: User) => void; }
const Ctx = createContext<AuthCtx>({ user: null, loading: true, login: () => {}, logout: () => {}, setUser: () => {} });
export const useAuth = () => useContext(Ctx);

/** Session lives in localStorage (`turfnest-token` + `turfnest-user`) so the
 *  client can attach `Authorization: Bearer …` to every API call and survive
 *  reloads on the private dashboards. See README for the trade-off discussion. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    try { const raw = localStorage.getItem(USER_KEY); if (raw && localStorage.getItem(TOKEN_KEY)) setUserState(JSON.parse(raw) as User); } catch { /* corrupted storage */ }
    setLoading(false);
  }, []);
  const login = useCallback((token: string, u: User) => { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(u)); setUserState(u); }, []);
  const logout = useCallback(() => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); setUserState(null); }, []);
  const setUser = useCallback((u: User) => { localStorage.setItem(USER_KEY, JSON.stringify(u)); setUserState(u); }, []);
  const value = useMemo(() => ({ user, loading, login, logout, setUser }), [user, loading, login, logout, setUser]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Private-route guard: guests are sent to /login?next=<current path> and
 *  returned there after sign-in; wrong roles go to their own dashboard. */
export function PrivateRoute({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter(); const pathname = usePathname();
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
    else if (roles && !roles.includes(user.role) && user.role !== "admin") router.replace(`/dashboard/${user.role}`);
  }, [loading, user, roles, router, pathname]);
  if (loading || !user || (roles && !roles.includes(user.role) && user.role !== "admin"))
    return <div className="flex min-h-[50vh] items-center justify-center gap-3 text-nest-700 dark:text-nest-200"><Loader2 className="animate-spin" /> Checking your session…</div>;
  return <>{children}</>;
}
export const dashboardPath = (role?: Role) => `/dashboard/${role || "player"}`;
