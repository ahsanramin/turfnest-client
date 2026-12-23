export type Role = "player" | "owner" | "admin";
export interface User { id: string; _id?: string; name: string; email: string; role: Role; image?: string; phone?: string; isBlocked?: boolean; is_blocked?: boolean; createdAt?: string; platformFeePaidAt?: string; }
export interface Turf {
  id: string; _id?: string; title: string; name?: string; slug?: string; description?: string;
  images?: string[]; image?: string; sport?: string; category?: string; location?: string; area?: string; address?: string;
  pricePerHour?: number; price_per_hour?: number; price?: number; surfaceType?: string; surface_type?: string;
  indoorOutdoor?: string; indoor_outdoor?: string; facilities?: string[]; rules?: string[] | string;
  openingTime?: string; closingTime?: string; status?: string; isActive?: boolean; isFeatured?: boolean; is_featured?: boolean;
  ratingAvg?: number; rating_avg?: number; rating?: number; bookingCount?: number; booking_count?: number;
  owner?: { name?: string; email?: string } | string; ownerId?: string; ownerName?: string; ownerEmail?: string; createdAt?: string; ownerFee?: { amount: number; paid: boolean; status: string }; turfFee?: { amount: number; paid: boolean; status: string };
}
export interface Booking {
  id: string; _id?: string; turf?: Turf | string; turfId?: string; player?: User | string; user?: User | string;
  date?: string; bookingDate?: string; booking_date?: string; slot?: string; startTime?: string; endTime?: string;
  start_time?: string; end_time?: string; totalAmount?: number; amount?: number; total_amount?: number;
  status?: string; paymentStatus?: string; payment_status?: string; teamSize?: number; phone?: string; note?: string; createdAt?: string;
  reference?: string; turfName?: string; turfArea?: string; sport?: string; playerName?: string; playerEmail?: string; durationHours?: number;
}
export interface Payment { id: string; _id?: string; booking?: Booking | string; bookingId?: string; user?: User | string; amount?: number; currency?: string; status?: string; transactionId?: string; stripeSessionId?: string; createdAt?: string; payerName?: string; playerName?: string; payerEmail?: string; playerEmail?: string; ownerName?: string; turfName?: string; bookingReference?: string; reference?: string; bookingDate?: string; startTime?: string; commission?: number; ownerNet?: number; purpose?: string; }
export interface Review { id: string; _id?: string; user?: User | string; player?: User | string; name?: string; rating?: number; comment?: string; text?: string; createdAt?: string; turf?: Turf | string; }
export interface NotificationItem { id: string; _id?: string; title?: string; message?: string; type?: string; isRead?: boolean; is_read?: boolean; createdAt?: string; }
export const turfId = (t: Turf) => String(t.id || t._id || "");
export const slugify = (name: string) => name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
/** Public turf URL uses the name slug, e.g. /turfs/bashundhara-basketball-court */
export const turfSlug = (t: Turf) => t.slug || slugify(t.name || t.title || "") || turfId(t);
export const turfPath = (t: Turf) => `/turfs/${turfSlug(t)}`;
export const turfPrice = (t: Turf) => Number(t.pricePerHour ?? t.price_per_hour ?? t.price ?? 0);
export const turfRating = (t: Turf) => Number(t.ratingAvg ?? t.rating_avg ?? t.rating ?? 0);
export const turfBookings = (t: Turf) => Number(t.bookingCount ?? t.booking_count ?? 0);
export const turfImage = (t: Turf) => t.images?.[0] || t.image || FALLBACK_IMG;
export const FALLBACK_IMG = "https://images.unsplash.com/photo-1547347298-4074fc3086f0?q=80&w=1600&auto=format&fit=crop";
export const money = (n?: number) => `৳${Number(n || 0).toLocaleString("en-US")}`;
export const titleCase = (s?: string) => (s || "").replace(/[_-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
export const fmtDate = (s?: string) => { if (!s) return "—"; const d = new Date(s); return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
export const personName = (p?: User | string) => (typeof p === "string" ? p : p?.name || p?.email || "—");
export const bookingTurfTitle = (b: Booking) => b.turfName || (typeof b.turf === "object" && b.turf ? b.turf.title || b.turf.name || "Turf" : "Turf booking");
export const bookingPlayerName = (b: Booking) => b.playerName || personName(b.player || b.user);

export interface PublicStats { totalTurfs: number; totalPlayers: number; totalOwners: number; totalBookings: number; totalReviews: number; areas: string[]; sports: string[]; }
export interface HomeReview { id?: string; _id?: string; playerName: string; playerImage?: string; rating: number; comment: string; turfName?: string; }
