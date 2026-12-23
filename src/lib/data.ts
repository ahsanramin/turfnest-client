const img = (id: string) => `https://images.unsplash.com/${id}?q=80&w=1600&auto=format&fit=crop`;
export const HERO_SLIDES = [
  { src: img("photo-1529900748604-07564a03e7a6"), title: "Floodlit football turfs", sub: "Good artificial grass, clear prices, booking in under a minute." },
  { src: img("photo-1574629810360-7efbbe195018"), title: "Your home ground, on demand", sub: "Real slot availability — no phone calls, no double bookings." },
  { src: img("photo-1459865264687-595d652de67e"), title: "Cricket, futsal & more", sub: "Football, cricket, futsal and more — courts across the city." },
  { src: img("photo-1560272564-c83b66b1ad12"), title: "Play under the lights", sub: "Evening slots with floodlights, showers and parking." },
  { src: img("photo-1431324155629-1a6deb1dec8d"), title: "Book. Play. Repeat.", sub: "Pay online and get your slot confirmed right away." },
];
export const CATEGORIES = [
  { name: "Football", sport: "football", desc: "5-a-side to 11-a-side floodlit turfs", src: img("photo-1579952363873-27f3bade9f55") },
  { name: "Futsal", sport: "futsal", desc: "Fast indoor courts, grippy surfaces", src: img("photo-1518604666860-9ed391f76460") },
  { name: "Cricket", sport: "cricket", desc: "Box cricket & practice nets", src: img("photo-1531415074968-036ba1b575da") },
  { name: "Badminton", sport: "badminton", desc: "Wooden & synthetic shuttle courts", src: img("photo-1626224583764-f87db24ac4ea") },
  { name: "Basketball", sport: "basketball", desc: "Half & full courts, indoor and out", src: img("photo-1546519638-68e109498ffc") },
  { name: "Tennis", sport: "tennis", desc: "Hard courts for singles and doubles", src: img("photo-1554068865-24cecd4e34b8") },
];
export const FAQS = [
  { q: "How do I book a turf?", a: "Pick a turf, choose a date and an available slot, then confirm. You'll pay by card on TurfNest's own payment page (Stripe sandbox); once the server verifies payment, your booking is confirmed." },
  { q: "Can the same slot be booked twice?", a: "No. Availability is checked on the server and protected by a database constraint, so one slot can only ever have one active booking." },
  { q: "What if payment fails or I cancel?", a: "Unpaid or cancelled bookings release the slot immediately. Paid cancellations follow the turf's cancellation policy shown on its details page." },
  { q: "I'm a turf owner. How do I list my ground?", a: "Register as an Owner, add your turf with photos and facilities from your dashboard, and an admin will approve it before it goes live." },
  { q: "Is real money charged in checkout?", a: "No — TurfNest runs Stripe in sandbox/test mode. Use Stripe's test card 4242 4242 4242 4242 with any future date and CVC." },
];
export const ADMIN_INFO = { name: "Ahsan Labib Ramin", role: "Founder & Platform Admin", email: "ahsanramin25@gmail.com", phone: "01791709212", bio: "Full-stack developer. He built TurfNest after seeing matches ruined by double-booked slots, and he checks every new turf listing before it goes live." };

export const ARTICLES = [
  { slug: "avoid-double-booking", tag: "Booking tips", read: "4 min read", title: "How to avoid a double-booked slot", excerpt: "Why phone-call booking fails, and how a live slot grid with a server-side hold keeps your match safe.", src: img("photo-1522778119026-d647f0596c20"), body: ["Most turf arguments start the same way: two teams, one hour, both promised the ground. It happens because availability lives in a notebook or a chat thread that nobody else can see.", "On TurfNest the slot grid is the single source of truth. When you start checkout, the slot is held for 15 minutes; when payment is verified on the server, the booking is confirmed and that hour disappears for everyone else.", "Practical tip: book the slot before you announce the match to your team, and keep the confirmation from your dashboard. If a slot shows as taken, pick the next hour instead of calling the owner — the grid is already correct."] },
  { slug: "choose-right-turf", tag: "Player guide", read: "5 min read", title: "Choosing the right turf for your team", excerpt: "Surface, size, floodlights and facilities — a simple checklist before you pay for an hour.", src: img("photo-1517466787929-bc90951d0974"), body: ["Start with the surface. Artificial grass suits football and futsal in any weather; wooden or synthetic courts are kinder for badminton and basketball. Check the listing photos and the surface label before booking.", "Next, size and lights. A 5-a-side cage feels very different from a 7-a-side rooftop, and evening matches need proper floodlights. Facilities like showers, parking and a viewing deck matter more than players expect.", "Finally, read real reviews from completed bookings on the turf page. They only come from players who actually played there, so they are a fair guide to quality."] },
  { slug: "owner-listing-guide", tag: "For owners", read: "4 min read", title: "Owner guide: list your ground well", excerpt: "Clear photos, honest facilities and the right hourly price get your turf approved and booked faster.", src: img("photo-1575361204480-aadea25e6e68"), body: ["Owners register free, add a turf from the dashboard, and an admin checks the listing before it goes live. Listings with a clear wide photo of the playing surface are approved fastest.", "Write the description for a player deciding in ten seconds: sport, size, surface, floodlights, and what is included in the hour. List facilities honestly — players review after completed bookings.", "Price by the hour and keep your dashboard notifications on. Booking requests arrive there, and approving quickly keeps your calendar full."] },
];
export const TRUST_IMAGE = img("photo-1526232761682-d26e03ac148e");
