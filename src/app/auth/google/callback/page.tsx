"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, Loader2 } from "lucide-react";
import { apiPost } from "@/lib/api";
import { dashboardPath, useAuth } from "@/components/AuthProvider";
import { extractSession } from "@/components/AuthForms";

function CallbackInner() {
  const params = useSearchParams(); const router = useRouter(); const { login } = useAuth();
  const [error, setError] = useState(""); const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    const code = params.get("code"); const oauthError = params.get("error");
    if (oauthError || !code) { setError(oauthError ? `Google sign-in was cancelled (${oauthError}).` : "No authorization code returned by Google."); return; }
    // Exchange the code on our server — the Google client secret never reaches the browser.
    apiPost("/auth/google", { code, redirectUri: `${window.location.origin}/auth/google/callback` })
      .then((r) => { const { token, user } = extractSession(r.data, r.raw as Record<string, unknown>);
        login(token, user); toast.success(`Welcome, ${user.name}!`); router.replace(dashboardPath(user.role)); })
      .catch((e) => setError(e instanceof Error ? e.message : "Google sign-in failed."));
  }, [params, login, router]);
  return <section className="mx-auto max-w-md px-4 py-24 text-center">
    {error ? <><AlertTriangle className="mx-auto text-rose-500" size={52} />
      <h1 className="mt-5 text-2xl font-black">Google sign-in failed</h1>
      <p className="mt-2 text-slate-600 dark:text-emerald-100/70">{error}</p>
      <Link href="/login" className="btn-primary mt-7">Back to login</Link></>
    : <><Loader2 className="mx-auto animate-spin text-nest-600 dark:text-nest-300" size={52} />
      <h1 className="mt-5 text-2xl font-black">Signing you in with Google…</h1>
      <p className="mt-2 text-slate-600 dark:text-emerald-100/70">Exchanging your authorization code securely on the server.</p></>}
  </section>;
}
export default function GoogleCallbackPage() { return <Suspense fallback={null}><CallbackInner /></Suspense>; }
