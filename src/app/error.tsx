"use client";
import { AlertTriangle, RotateCcw } from "lucide-react";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="mx-auto max-w-2xl px-4 py-24 text-center" role="alert">
    <AlertTriangle className="mx-auto text-rose-500" size={60} />
    <h1 className="mt-6 text-3xl font-black">Something broke on the pitch</h1>
    <p className="mt-3 text-slate-600 dark:text-emerald-100/70">{error.message || "An unexpected error occurred."}</p>
    <button onClick={reset} className="btn-primary mt-8"><RotateCcw size={16} /> Try again</button>
  </section>;
}
