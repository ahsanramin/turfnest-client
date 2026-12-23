import HomeClient, { type HomeInitialData } from "@/components/HomeClient";
import type { HomeReview, PublicStats, Turf } from "@/lib/types";

/** Homepage is server-rendered with ISR: featured/popular turfs, stats and
 *  reviews are fetched on the server so the first paint (and crawlers on a
 *  slow connection) already see real listings — no empty-state flash.
 *  A failed server fetch passes `null`, and the client then shows loading
 *  skeletons until its own fetch answers. */
export const revalidate = 60;

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "https://turfnest-server.vercel.app/api").replace(/\/$/, "");

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const raw = (await res.json()) as { data?: T };
    return (raw.data ?? null) as T | null;
  } catch {
    return null;
  }
}
const asArray = <T,>(v: T[] | null): T[] | null => (Array.isArray(v) ? v : null);

export default async function HomePage() {
  const [featured, popular, stats, reviews] = await Promise.all([
    getJson<Turf[]>("/turfs?featured=true&limit=6"),
    getJson<Turf[]>("/turfs?sort=popular&limit=12"),
    getJson<PublicStats>("/stats/public"),
    getJson<HomeReview[]>("/reviews?limit=6"),
  ]);
  const initial: HomeInitialData = {
    featured: asArray(featured),
    popular: asArray(popular),
    stats: stats && typeof stats === "object" ? stats : null,
    reviews: asArray(reviews),
  };
  return <HomeClient initial={initial} />;
}
