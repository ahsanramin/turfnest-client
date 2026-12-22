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
  { q: "How do I book a turf?", a: "Pick a turf, choose a date and an available slot, then confirm. You'll be redirected to secure Stripe sandbox checkout; once the server verifies payment, your booking is confirmed." },
  { q: "Can the same slot be booked twice?", a: "No. Availability is checked on the server and protected by a database constraint, so one slot can only ever have one active booking." },
  { q: "What if payment fails or I cancel?", a: "Unpaid or cancelled bookings release the slot immediately. Paid cancellations follow the turf's cancellation policy shown on its details page." },
  { q: "I'm a turf owner. How do I list my ground?", a: "Register as an Owner, add your turf with photos and facilities from your dashboard, and an admin will approve it before it goes live." },
  { q: "Is real money charged in checkout?", a: "No — TurfNest runs Stripe in sandbox/test mode. Use Stripe's test card 4242 4242 4242 4242 with any future date and CVC." },
];
export const ADMIN_INFO = { name: "Ahsan Labib Ramin", role: "Founder & Platform Admin", email: "ahsanramin25@gmail.com", phone: "01791709212", bio: "Full-stack developer. He built TurfNest after seeing matches ruined by double-booked slots, and he checks every new turf listing before it goes live." };

