import type { Turf } from "./types";
const img = (id: string) => `https://images.unsplash.com/${id}?q=80&w=1600&auto=format&fit=crop`;
export const HERO_SLIDES = [
  { src: img("photo-1529900748604-07564a03e7a6"), title: "Floodlit football turfs", sub: "Premium artificial grass, booked in under a minute." },
  { src: img("photo-1574629810360-7efbbe195018"), title: "Your home ground, on demand", sub: "Real slot availability — no phone calls, no double bookings." },
  { src: img("photo-1459865264687-595d652de67e"), title: "Cricket, futsal & more", sub: "Multi-sport courts across the city, one nest for every game." },
  { src: img("photo-1560272564-c83b66b1ad12"), title: "Play under the lights", sub: "Evening slots with pro lighting, showers and parking." },
  { src: img("photo-1431324155629-1a6deb1dec8d"), title: "Book. Play. Repeat.", sub: "Secure sandbox checkout and instant booking confirmation." },
];
export const CATEGORIES = [
  { name: "Football", sport: "football", desc: "5-a-side to 11-a-side floodlit turfs", src: img("photo-1579952363873-27f3bade9f55") },
  { name: "Futsal", sport: "futsal", desc: "Fast indoor courts, grippy surfaces", src: img("photo-1518604666860-9ed391f76460") },
  { name: "Cricket", sport: "cricket", desc: "Box cricket & practice nets", src: img("photo-1531415074968-036ba1b575da") },
  { name: "Badminton", sport: "badminton", desc: "Wooden & synthetic shuttle courts", src: img("photo-1626224583764-f87db24ac4ea") },
  { name: "Basketball", sport: "basketball", desc: "Half & full courts, indoor and out", src: img("photo-1546519638-68e109498ffc") },
  { name: "Tennis", sport: "tennis", desc: "Hard courts with coaching slots", src: img("photo-1554068865-24cecd4e34b8") },
];
/** Showcase fallback used only when the API is unreachable on the home page,
 *  so the landing experience never renders blank. Real data always wins. */
export const FALLBACK_TURFS: Turf[] = [
  { id: "demo-1", title: "Emerald Arena — Mirpur", sport: "football", area: "Mirpur", location: "Mirpur 10, Dhaka", pricePerHour: 1800, ratingAvg: 4.9, bookingCount: 342, isFeatured: true, images: [HERO_SLIDES[0].src, HERO_SLIDES[3].src], facilities: ["Floodlights", "Showers", "Parking", "Cafeteria"], description: "FIFA-grade artificial turf with stadium lighting and a players' lounge." },
  { id: "demo-2", title: "Nest Futsal Court — Uttara", sport: "futsal", area: "Uttara", location: "Sector 7, Uttara, Dhaka", pricePerHour: 1200, ratingAvg: 4.8, bookingCount: 287, isFeatured: true, images: [HERO_SLIDES[1].src], facilities: ["Indoor", "AC", "Lockers"], description: "Climate-controlled indoor futsal with pro grip surface." },
  { id: "demo-3", title: "Skyline Box Cricket — Banani", sport: "cricket", area: "Banani", location: "Road 11, Banani, Dhaka", pricePerHour: 1500, ratingAvg: 4.7, bookingCount: 198, isFeatured: true, images: [HERO_SLIDES[2].src], facilities: ["Nets", "Floodlights", "Seating"], description: "Rooftop box cricket with skyline views and full netting." },
  { id: "demo-4", title: "GreenNest Stadium Turf — Dhanmondi", sport: "football", area: "Dhanmondi", location: "Road 27, Dhanmondi, Dhaka", pricePerHour: 2200, ratingAvg: 5.0, bookingCount: 411, isFeatured: true, images: [HERO_SLIDES[4].src], facilities: ["Floodlights", "Showers", "Parking", "Referee"], description: "Our flagship 7-a-side arena in the heart of Dhanmondi." },
];
export const REVIEWS = [
  { name: "Tanvir Hasan", role: "Weekend league captain", rating: 5, text: "Booked a Friday night slot in 40 seconds. The slot grid is honest — what you see is what's free." },
  { name: "Nusrat Jahan", role: "Futsal player", rating: 5, text: "Finally a turf app that feels premium. Payment verified instantly and the owner confirmed within minutes." },
  { name: "Arif Chowdhury", role: "Turf owner, Mirpur", rating: 5, text: "As an owner, approvals and payments are all in one dashboard. Double bookings simply stopped happening." },
  { name: "Mehedi Rabbi", role: "Box cricket regular", rating: 4, text: "Clean design, clear rules, fair prices. The reminder notification saved our match twice." },
];
export const FAQS = [
  { q: "How do I book a turf?", a: "Pick a turf, choose a date and an available slot, then confirm. You'll be redirected to secure Stripe sandbox checkout; once the server verifies payment, your booking is confirmed." },
  { q: "Can the same slot be booked twice?", a: "No. Availability is checked on the server and protected by a database constraint, so one slot can only ever have one active booking." },
  { q: "What if payment fails or I cancel?", a: "Unpaid or cancelled bookings release the slot immediately. Paid cancellations follow the turf's cancellation policy shown on its details page." },
  { q: "I'm a turf owner. How do I list my ground?", a: "Register as an Owner, add your turf with photos and facilities from your dashboard, and an admin will approve it before it goes live." },
  { q: "Is real money charged in checkout?", a: "No — TurfNest runs Stripe in sandbox/test mode. Use Stripe's test card 4242 4242 4242 4242 with any future date and CVC." },
];
export const DEMO_ACCOUNTS = [
  { role: "player" as const, label: "Demo Player", email: "player@turfnest.com", password: "Player@123" },
  { role: "owner" as const, label: "Demo Owner", email: "owner@turfnest.com", password: "Owner@123" },
  { role: "admin" as const, label: "Demo Admin", email: "admin@turfnest.com", password: "Admin@123" },
];
export const ADMIN_INFO = { name: "Ahsan Labib Ramin", role: "Founder & Platform Admin", email: "ahsanramin25@gmail.com", phone: "01791709212", bio: "Full-stack developer who built TurfNest so players never lose a match to a double-booked slot again. He reviews every turf listing and keeps the nest fair for players and owners alike." };
