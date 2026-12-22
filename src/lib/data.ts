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
  { role: "player" as const, label: "Demo Player", email: "player@turfnest.demo", password: "Player@123" },
  { role: "owner" as const, label: "Demo Owner", email: "owner@turfnest.demo", password: "Owner@123" },
  { role: "admin" as const, label: "Demo Admin", email: "admin@turfnest.demo", password: "Admin@123" },
];
export const ADMIN_INFO = { name: "Ahsan Labib Ramin", role: "Founder & Platform Admin", email: "ahsanramin25@gmail.com", phone: "01791709212", bio: "Full-stack developer who built TurfNest so players never lose a match to a double-booked slot again. He reviews every turf listing and keeps the nest fair for players and owners alike." };

export const COACHES = [
  { name: "Coach Imran Hossain", sport: "Football", exp: "12 yrs · AFC B Licence", rating: 4.9, price: 1500, src: img("photo-1560272564-c83b66b1ad12"), bio: "Former national league midfielder specialising in youth development and small-sided tactics." },
  { name: "Coach Farhana Akter", sport: "Badminton", exp: "8 yrs · BWF Level 2", rating: 5.0, price: 1000, src: img("photo-1626224583764-f87db24ac4ea"), bio: "National doubles player coaching footwork, smash technique and match temperament." },
  { name: "Coach Shakil Ahmed", sport: "Cricket", exp: "10 yrs · BCB Level 2", rating: 4.8, price: 1200, src: img("photo-1531415074968-036ba1b575da"), bio: "Batting and wicket-keeping specialist for box-cricket and academy pathways." },
  { name: "Coach Rifat Islam", sport: "Futsal", exp: "7 yrs · AFC Futsal L1", rating: 4.9, price: 1100, src: img("photo-1518604666860-9ed391f76460"), bio: "High-press futsal systems, rotation patterns and goalkeeper distribution." },
];
export const ARTICLES = [
  { slug: "choose-right-turf", title: "How to choose the right turf for your team", tag: "Guide", mins: 5, src: HERO_SLIDES[0].src, excerpt: "Surface, size, lighting and location — the four checks that decide whether your match feels pro or painful.", body: ["Start with the surface. Quality artificial grass with proper infill protects knees and keeps the ball rolling true; worn, shiny patches mean slips and unpredictable bounce.", "Match the size to your format: 5-a-side needs roughly 40×20m, 7-a-side closer to 60×40m. Too small and the game becomes pinball; too big and everyone is gassed by half-time.", "Check lighting for evening slots, plus showers, parking and drinking water. On TurfNest every listing shows facilities up front, and verified reviews tell you what the photos don't."] },
  { slug: "avoid-double-booking", title: "Why double bookings happen — and how TurfNest stops them", tag: "Inside TurfNest", mins: 4, src: HERO_SLIDES[1].src, excerpt: "Phone-call bookings race each other. A database constraint doesn't. Here's the engineering behind one-slot-one-booking.", body: ["Traditional turf booking runs on phone calls and notebooks. Two staff members can promise the same 8 PM slot to two teams, and nobody finds out until both arrive.", "TurfNest checks availability on the server and protects each turf-date-slot combination with a database unique constraint. Even if two players tap Book in the same millisecond, exactly one succeeds.", "Payment is verified server-side with Stripe before a booking is confirmed, so a screenshot can never fake a paid slot."] },
  { slug: "futsal-tactics-beginners", title: "5 futsal tactics every beginner team should learn", tag: "Coaching", mins: 6, src: HERO_SLIDES[3].src, excerpt: "Rotations, the pivot, and why your goalkeeper is your best playmaker.", body: ["Futsal rewards movement. The classic 3-1 system uses a pivot with their back to goal while wings rotate to create passing lanes.", "Press in pairs, never alone, and always show the ball carrier toward the sideline where space runs out.", "Finally, use your goalkeeper as a fifth player in build-up — it is the easiest overload in the sport."] },
  { slug: "owner-playbook", title: "The turf owner's playbook: filling weekday slots", tag: "For Owners", mins: 5, src: HERO_SLIDES[4].src, excerpt: "Off-peak pricing, league partnerships and reviews — how top owners keep their ground busy Monday to Thursday.", body: ["Weekends sell themselves; weekdays are won with pricing. A modest off-peak discount beats an empty pitch every time.", "Partner with local leagues and corporate teams for recurring slots, and respond to booking requests fast — response time shows in your reviews.", "Keep photos fresh and facilities honest. Owners on TurfNest with complete listings get measurably more bookings."] },
];
export const PLANS = [
  { name: "Player Free", price: 0, period: "forever", tagline: "For casual matches with friends", features: ["Unlimited turf search & booking", "Real-time slot availability", "Secure sandbox checkout", "Booking history & reviews", "Email notifications"], cta: "Start free", featured: false },
  { name: "Player Pro", price: 499, period: "month", tagline: "For league regulars & captains", features: ["Everything in Free", "Priority access to peak slots", "Free cancellation up to 6h before", "Team roster & split payments (soon)", "Exclusive member pricing"], cta: "Go Pro", featured: true },
  { name: "Owner Partner", price: 1499, period: "month", tagline: "For turf & court owners", features: ["Unlimited turf listings", "Booking approvals dashboard", "Payments & revenue analytics", "Featured placement eligibility", "Priority admin support"], cta: "List your turf", featured: false },
];
