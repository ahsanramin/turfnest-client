<h1 align="center">
  <img src="https://turfnest-client.vercel.app/turfnest-logo.webp" alt="TurfNest — Book. Play. Repeat." width="280" align="middle" />
  TurfNest
</h1>

## TurfNest — Client 🏟️

**Book. Play. Repeat.** — a premium turf & court booking platform for Bangladesh,
built for the Programming Hero Web Instructor Trainee (Mentor Track) Task Assessment.

🌐 **Live client:** https://turfnest-client.vercel.app ·
**Live server:** https://turfnest-server.vercel.app ·
**Server repo:** https://github.com/ahsanramin/turfnest-server

Players find floodlit turfs, see **real slot availability**, pay through **Stripe
sandbox checkout verified on the server**, and manage everything from a personal
dashboard. Turf owners list grounds and approve requests; the admin approves
listings, manages roles and watches every payment.

![Stack](https://img.shields.io/badge/Next.js-15-black) ![TypeScript](https://img.shields.io/badge/TypeScript-TSX%20only-blue) ![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-v4-38bdf8)

## ✨ Highlights

- **Premium 3D/interactive design** — pointer-tracked CSS 3D tilt cards, glass
  surfaces, gradient orbs, Ken Burns hero slider (5 slides), animated counters;
  transform/opacity only, `prefers-reduced-motion` respected.
- **Persistent theme toggle** — dark (default) / light, restored before paint
  from `localStorage` (`turfnest-theme`), no flash.
- **Three role dashboards** — Player, Owner and Admin with sidebar menus,
  Recharts analytics (area/bar/pie), tables, notifications and profile editing.
- **Server-driven discovery** — search, sport/area/price filters, sorting and
  pagination all happen on the API; skeleton, empty and error states included,
  plus a quick-view modal.
- **Honest slot grid** — booked/past hours are struck through; booking requires
  login and returns you to the turf afterwards (`?next=`). Duration is
  **1–3 hours**, dates open **30 days** ahead, cancellation is free until
  **24 hours** before the slot, and paid/approved bookings show a
  `TRF-XXXXXX` reference in the dashboards. The homepage is server-rendered
  (ISR, 60s) so real turfs appear on first paint — skeletons, never an
  empty-state flash, while data loads.
- **Stripe sandbox flow** — booking → TurfNest payment page with embedded Stripe Elements card form → server verifies the PaymentIntent — no hosted-checkout redirect; if the publishable key is missing the page shows a configuration error
  verifies the session **on the server** before anything is marked paid.
  Test card: `4242 4242 4242 4242`, any future date + CVC. No real money.
- **Google sign-in** — OAuth code flow; the browser only holds the public
  client ID, the code is exchanged by the server.
- **ImgBB uploads via the API** — owners upload turf images (JPG/PNG/WebP,
  ≤5 MB, preview + remove) or paste image URLs as a fallback. The ImgBB key
  never reaches the browser.

## 🗺️ Routes

| Route | What it does |
| --- | --- |
| `/` | Hero slider, real approved turfs or empty state, categories, how-it-works, trust strip, FAQ, meet-the-admin, CTA + contact |
| `/turfs` | Server search/filter/sort/pagination, quick-view modal |
| `/turfs/[id]` | Gallery, facilities, rules, date + slot availability, booking modal → Stripe, reviews, similar turfs |
| `/about` · `/contact` · `/help` · `/privacy` · `/terms` | Company & legal pages |
| `/login` · `/register` | Email/password, player/owner choice, Google button |
| `/auth/google/callback` | Exchanges the Google code via the API |
| `/payment/success?session_id=…` | Server-side Stripe verification result |
| `/dashboard` | Redirects to the signed-in role's dashboard |
| `/dashboard/player` | Stats + charts, bookings (cancel/review), payments, notifications, profile |
| `/dashboard/owner` | Stats + chart, turf CRUD (ImgBB upload + URL), booking requests (approve/reject/complete), payments, notifications, profile |
| `/dashboard/admin` | Stats + charts, users (role/block), turf approvals, all bookings, payments, notifications |

## 🔐 Demo accounts (seeded on the server)

| Role | Email | Password |
| --- | --- | --- |
| Player | `player@turfnest.demo` | `Player@123` |
| Owner | `owner@turfnest.demo` | `Owner@123` |

There is no demo admin account — admin access belongs to the real admin only. These test accounts are documented here only and are not shown on the website. No fake turfs are seeded; listings appear only after a real owner adds one and an admin approves it.

## 🚀 Local setup

```bash
npm install
cp .env.example .env.local   # fill in the two values below
npm run dev                  # http://localhost:3000
npm run build                # production build
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | TurfNest API base, e.g. `http://localhost:5000/api` (no trailing slash) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth **Web** client ID. Authorised redirect URI: `<origin>/auth/google/callback` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe **publishable** key (`pk_test_…` sandbox). Enables the embedded Elements card form on `/payment/[bookingId]`; without it, the payment page shows a configuration error (never a hosted-checkout redirect) |

Only public values belong here — the Stripe publishable key is public by design; Stripe/ImgBB/Google **secrets** live on the server.

## 🧠 Design decisions

- **Token storage:** the JWT and basic profile are kept in `localStorage`
  (`turfnest-token`, `turfnest-user`) so the SPA can attach
  `Authorization: Bearer …` to every API call and private dashboards survive
  reloads. Trade-off: localStorage is readable by any script on the origin, so
  we keep the token short-lived on the server, never render unsanitised HTML,
  and clear both keys on logout. An httpOnly-cookie variant is the documented
  hardening path if the API and client share a parent domain.
- **One slot, one booking:** the client only *displays* availability — the
  server re-checks and a database unique constraint on (turf, date, slot)
  guarantees exactly one winner under concurrency.
- **Payment trust:** amounts come from the booking on the server, never the
  browser. The card form is Stripe Elements (card data only inside Stripe's
  iframe, never TurfNest); after confirmation the server re-retrieves the
  PaymentIntent from Stripe and verifies status, amount, currency and
  booking metadata before marking Paid (idempotent, no webhook).
- **TypeScript/TSX only** — zero `.js`/`.jsx` app files (only
  `postcss.config.mjs`, as Tailwind v4 requires).
- **Performance:** CSS-only 3D (no WebGL), lazy images, debounced search,
  transform/opacity animations, reduced-motion support.

## 🔌 API contract used by this client

`POST /auth/register|login|google` · `GET|PATCH /auth/me`
· `GET /turfs?search&sport&area&minPrice&maxPrice&sort&page&limit`
· `GET /turfs/:id` · `GET /turfs/:id/availability?date=` · `GET /reviews?turfId=`
· `POST /reviews` · `POST /bookings {turfId, bookingDate, startTime, durationHours, phone}`
· `POST /payments/payment-intent {bookingId}` · `POST /payments/verify-intent {paymentIntentId}`
· hosted checkout is disabled (`POST /payments/checkout` returns 410)
· `GET /bookings/mine|owner` · `PATCH /bookings/:id/status` · `DELETE /bookings/:id`
· `GET /payments/mine|owner` · `GET /notifications` · `PATCH /notifications/:id/read`
· owner: `GET /turfs/mine`, `POST|PATCH|DELETE /turfs[/:id]`, `POST /upload`
· admin: `GET /admin/users`, `PATCH /admin/users/:id`, `GET /admin/turfs?status=`,
`GET /admin/stats`, `PATCH /turfs/:id/approve`, `GET /bookings`, `GET /payments`.

Responses use the `{ success, message, data }` envelope; list payloads may be a
bare array or wrapped (`items`/`turfs`/`bookings`/…), which `src/lib/api.ts`
normalises.

## 👤 Admin

**Ahsan Labib Ramin** — Founder & Platform Admin · ahsanramin25@gmail.com · 01791709212

## 🔮 Future scope

Team rosters with split payments, recurring league bookings, push notifications,
owner payout reports, and a React Native companion app.


## Money rules

- **Each turf has its own ৳100,000 publish fee** (`purpose=turf_fee`, embedded Stripe Elements on `/payment/owner-fee?turfId=…`, server-verified, no webhook). **No turf is published until that turf's fee is paid** — it stays pending/hidden, admin approval is blocked (403). Legacy per-owner `owner_fee` payments were credited to one turf of that owner; every other turf paid its own fee (30 turfs = ৳3,000,000). After the fee is paid, the admin manually approves the turf from **Dashboard → Turf approvals** to publish it, and can **unpublish any published turf at any moment** from the same page (`PATCH /api/admin/turfs/:id/publish`); unpublished turfs are hidden from public listing, detail and booking, the owner is notified, and the admin can publish them again later. Admin income = 10% booking commission + per-turf fees collected/due.
- On every **paid booking**, the admin takes **10% commission** and the owner nets **90%**, calculated only from real paid bookings.
- Players pay on TurfNest's own premium payment page (`/payment/[bookingId]`) with an embedded Stripe Elements card form; the server creates the PaymentIntent and verifies it afterwards (no webhook). Hosted Checkout is only a fallback when `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is missing.
