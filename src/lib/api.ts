export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "https://turfnest-server.vercel.app/api").replace(/\/$/, "");
export const TOKEN_KEY = "turfnest-token";
export const USER_KEY = "turfnest-user";
export const getToken = () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY));

interface ApiEnvelope<T> { success?: boolean; message?: string; data?: T; token?: string; user?: unknown; pagination?: { page?: number; totalPages?: number; total?: number; limit?: number }; meta?: { page?: number; totalPages?: number; total?: number }; [k: string]: unknown; }

/** Thin fetch wrapper. Sends the JWT from localStorage as `Authorization: Bearer …`
 *  and unwraps the server's `{ success, message, data }` envelope. */
export async function api<T = unknown>(path: string, options: RequestInit = {}): Promise<{ data: T; message: string; raw: ApiEnvelope<T> }> {
  const token = getToken();
  const isForm = typeof FormData !== "undefined" && options.body instanceof FormData;
  const res = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    ...options,
    headers: { ...(isForm ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
  });
  let raw: ApiEnvelope<T> = {};
  try { raw = (await res.json()) as ApiEnvelope<T>; } catch { /* non-JSON */ }
  if (!res.ok || raw.success === false) throw new Error(raw.message || `Request failed (${res.status})`);
  return { data: (raw.data ?? raw) as T, message: raw.message || "Done", raw };
}
/** GETs are deduped while in flight (dashboard widgets asking for the same
 *  list at once share one request instead of racing duplicates). */
const inflightGets = new Map<string, Promise<unknown>>();
export const apiGet = <T,>(p: string): Promise<{ data: T; message: string; raw: ApiEnvelope<T> }> => {
  const existing = inflightGets.get(p);
  if (existing) return existing as Promise<{ data: T; message: string; raw: ApiEnvelope<T> }>;
  const req = api<T>(p).finally(() => inflightGets.delete(p));
  inflightGets.set(p, req);
  return req;
};
export const apiPost = <T,>(p: string, body?: unknown) => api<T>(p, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body ?? {}) });
export const apiPatch = <T,>(p: string, body?: unknown) => api<T>(p, { method: "PATCH", body: JSON.stringify(body ?? {}) });
export const apiPut = <T,>(p: string, body?: unknown) => api<T>(p, { method: "PUT", body: JSON.stringify(body ?? {}) });
export const apiDelete = <T,>(p: string) => api<T>(p, { method: "DELETE" });

/** Try a list of equivalent endpoints (server naming tolerance) and return the first success. */
export async function apiTry<T>(paths: string[]): Promise<T> {
  let last: unknown;
  for (const p of paths) { try { return (await apiGet<T>(p)).data; } catch (e) { last = e; } }
  throw last instanceof Error ? last : new Error("Request failed");
}
/** Normalise list payloads: array | {items|turfs|bookings|…:[…]} | {data:[…]} */
export function asList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const o = payload as Record<string, unknown>;
    for (const k of ["items", "turfs", "bookings", "payments", "users", "reviews", "notifications", "data", "results"]) if (Array.isArray(o[k])) return o[k] as T[];
  }
  return [];
}
export function paginationOf(raw: unknown, fallbackTotal: number) {
  const o = (raw || {}) as Record<string, unknown>;
  const p = (o.pagination || o.meta || {}) as Record<string, number>;
  const d = (o.data || {}) as Record<string, unknown>;
  const dp = (d.pagination || d.meta || {}) as Record<string, number>;
  return { totalPages: Number(p.totalPages || dp.totalPages || o.totalPages || d.totalPages || 1), total: Number(p.total || dp.total || o.total || d.total || fallbackTotal) };
}
