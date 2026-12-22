"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { dashboardPath, useAuth } from "@/components/AuthProvider";
export default function DashboardRedirect() {
  const { user, loading } = useAuth(); const router = useRouter();
  useEffect(() => {
    if (loading) return;
    router.replace(user ? dashboardPath(user.role) : "/login?next=%2Fdashboard");
  }, [loading, user, router]);
  return <div className="flex min-h-[50vh] items-center justify-center gap-3 font-semibold text-nest-700 dark:text-nest-200">
    <Loader2 className="animate-spin" /> Opening your dashboard…</div>;
}
