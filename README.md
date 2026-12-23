<div align="center">

<img src="https://turfnest-client.vercel.app/turfnest-logo.webp" alt="TurfNest logo" width="220" />

# TurfNest

### 🏟️ Book. Play. Repeat.

**A premium turf & court booking platform for Bangladesh** — real slot availability, in-site Stripe card payments, and three role dashboards (Player · Owner · Admin).

<br />

[![Live Client](https://img.shields.io/badge/🌐_Live_Client-turfnest--client.vercel.app-16a34a?style=for-the-badge)](https://turfnest-client.vercel.app)
[![Live Server](https://img.shields.io/badge/🖥️_Live_Server-turfnest--server.vercel.app-0f766e?style=for-the-badge)](https://turfnest-server.vercel.app)
[![Server Repo](https://img.shields.io/badge/📦_Server_Repo-turfnest--server-111827?style=for-the-badge&logo=github)](https://github.com/ahsanramin/turfnest-server)

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-TSX_only-3178c6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwindcss)
![Stripe](https://img.shields.io/badge/Stripe-Elements_Sandbox-635bff?style=flat-square&logo=stripe)
![Recharts](https://img.shields.io/badge/Recharts-Premium_Charts-22c55e?style=flat-square)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel)

</div>

---

> Built by **Ahsan Labib Ramin** for the Programming Hero **Web Instructor Trainee (Mentor Track) Task Assessment**.

## ✨ What is TurfNest?

Players discover floodlit turfs and courts, see **real booked/past slots struck through**, book 1–3 hour slots up to 30 days ahead, and pay **inside TurfNest** with an embedded Stripe card form. Owners list grounds, pay a per-turf publish fee, and manage booking requests. The admin manually approves every turf, can unpublish any turf at any moment, and watches every payment in a live ledger.

## 🚀 Live links

| Surface | Link |
| --- | --- |
| 🌐 Client (this repo) | https://turfnest-client.vercel.app |
| 🖥️ Server API | https://turfnest-server.vercel.app |
| 📚 API docs | https://turfnest-server.vercel.app/docs |
| ❤️ Health check | https://turfnest-server.vercel.app/health |
| 📦 Server repository | https://github.com/ahsanramin/turfnest-server |

## 🖼️ Screenshots

> Real screens live on the deployed site — open them directly:

| Screen | Live link |
| --- | --- |
| Homepage | https://turfnest-client.vercel.app |
| Browse turfs | https://turfnest-client.vercel.app/turfs |
| Turf details (slug URL) | https://turfnest-client.vercel.app/turfs/bashundhara-basketball-court |
| Login / Register | https://turfnest-client.vercel.app/login |
| Blog | https://turfnest-client.vercel.app/blog |

<div align="center">
<img src="https://turfnest-client.vercel.app/turfnest-og.jpg" alt="TurfNest — Book. Play. Repeat." width="720" />
</div>

## 🎯 Features

### 🏃 Player
- Server-driven discovery — search, sport / area / price filters, sorting, pagination
- Honest slot grid — booked & past hours struck through, double-booking blocked server-side
- Booking rules — **1–3 hours**, **30-day** advance window, free cancel until **24h** before
- **Matchday Checkout** — TurfNest's own premium payment page (currency choice BDT/USD, booking summary, embedded Stripe Elements card form — *never* a hosted-checkout redirect)
- `TRF-XXXXXX` booking reference, payment receipts, reviews after completed bookings
- Dashboard: stats + premium charts, bookings, payments, notifications, profile

### 🏟️ Owner
- Add / edit turfs with ImgBB image upload (via API) or image URLs
- **Per-turf publish fee** — see the money rules below
- Booking requests: approve / reject / complete
- Income page: 90% net earnings, per-turf fee status, premium charts
- Dashboard split into separate pages per job — never everything on one page

### 🛡️ Admin
- **Manual turf approval** — nothing publishes without admin approval
- **Unpublish / republish any turf at any moment** from Turf approvals
- Users & roles: change role, block/unblock, **delete any user** (premium confirm modal)
- All bookings, payments ledger with payer names, income (fees + 10% commission)
- Notifications for bookings, payments, turf submissions, fee payments and reviews

### 🎨 Design system
- AI-premium stadium design — gradients, glass, glow, pitch-line patterns
- Logo **always with the TurfNest name beside it**, everywhere it appears
- 4 premium modals: turf quick-view, booking confirm (match ticket), add/edit turf, review
- Premium Recharts in every dashboard — gradient bars/areas, donut with totals, glass tooltips
- Persistent dark/light theme, responsive, `prefers-reduced-motion` respected
- Server-rendered homepage (ISR) — real turfs on first paint, no empty-state flash
- Slug URLs by turf name (`/turfs/bashundhara-basketball-court`), old ID links redirect

## 💰 Money rules

| Rule | Detail |
| --- | --- |
| **Publish fee** | **৳100,000 per turf** — every turf has its own fee. **Age taka, pore publish:** no turf is published until *that turf's* fee is paid |
| **Approval** | After the fee is paid, the admin **manually approves** from Turf approvals |
| **Unpublish** | Admin can unpublish any turf at any moment; republishing still requires the fee paid |
| **Booking commission** | Admin **10%**, owner keeps **90%** net on every paid booking |
| **Payments** | Stripe sandbox, embedded Elements card form, server-verified PaymentIntent, **no webhook**, no hosted checkout (server returns `410` for it) |

Test card: `4242 4242 4242 4242` · any future expiry · any CVC. No real money moves.

## 👥 Roles

| Capability | Player | Owner | Admin |
| --- | :---: | :---: | :---: |
| Browse / search turfs, view availability | ✅ | ✅ | ✅ |
| Book, pay, cancel, review | ✅ | — | — |
| Create / edit own turfs | — | ✅ | ✅ |
| Pay per-turf publish fee | — | ✅ | — |
| Approve booking requests on own turf | — | ✅ | ✅ |
| Approve / unpublish turfs | — | — | ✅ |
| Manage / delete users | — | — | ✅ |
| Payments ledger & platform income | — | own | ✅ all |

## 🗺️ Routes

| Route | Purpose |
| --- | --- |
| `/` | Hero, real approved turfs, categories, how-it-works, FAQ, CTA |
| `/turfs` | Search / filter / sort / pagination + quick-view modal |
| `/turfs/[slug]` | Gallery, facilities, slot grid, booking modal, reviews |
| `/payment/[bookingId]` | Matchday Checkout — embedded Stripe card form |
| `/payment/owner-fee` | Per-turf publish-fee payment |
| `/payment/success` | Server-verified payment receipt |
| `/login` · `/register` | Email/password + Google sign-in |
| `/dashboard/player/*` | Overview, bookings, payments, notifications, profile |
| `/dashboard/owner/*` | Overview, my turfs, requests, payments, income, notifications, profile |
| `/dashboard/admin/*` | Overview, users, turf approvals, bookings, payments, income, notifications, profile |
| `/about` · `/blog` · `/contact` · `/help` · `/privacy` · `/terms` | Content & legal pages |

## 🔐 Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Player | `player01@turfnest.demo` | `Player@123` |
| Owner | `owner01@turfnest.demo` | `Owner@123` |
| Admin | `admin@turfnest.demo` | `Admin@123` |

> Demo admin is available for dashboard checking. Demo credentials live in this README only, never on the website.

## 🧰 Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router) · React 19 |
| Language | TypeScript — **TSX only**, zero JSX/JS app files |
| Styling | Tailwind CSS v4 · Lucide icons · Sonner toasts |
| Charts | Recharts (premium custom design) |
| Payments | Stripe Elements (`@stripe/react-stripe-js`) |
| Auth | JWT from API + Google OAuth code flow |
| Hosting | Vercel |

## 🏗️ Architecture

```mermaid
flowchart LR
    P[🏃 Player] --> C[Next.js Client<br/>turfnest-client]
    O[🏟️ Owner] --> C
    A[🛡️ Admin] --> C
    C -->|REST + JWT| S[Express API<br/>turfnest-server]
    C -->|Embedded card form| ST[Stripe Elements]
    S -->|Verify PaymentIntent| ST
    S --> DB[(MongoDB)]
    S --> IMG[ImgBB]
    S --> G[Google OAuth]
```

## ⚙️ Local setup

```bash
npm install
cp .env.example .env.local   # fill in the names below
npm run dev                  # http://localhost:3000
npm run build                # production build
```

### Environment variables (names only)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | TurfNest API base, e.g. `http://localhost:5000/api` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth Web client ID (redirect: `<origin>/auth/google/callback`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (`pk_test_…`) for the embedded card form |

> Only public values belong in the client. Stripe / ImgBB / Google **secrets** live on the server — never commit real values anywhere.

## 📁 Project structure

```text
src/
├── app/            # App Router pages (home, turfs, payment, dashboards…)
├── components/     # UI, modals, charts, dashboard views, Stripe form
└── lib/            # API client, types, helpers
```

## 👨‍💻 Author

**Ahsan Labib Ramin** — Full-stack web developer
[GitHub](https://github.com/ahsanramin) · [LinkedIn](https://linkedin.com/in/ahsan-labib-ramin) · [Portfolio](https://ahsans-labib-ramin-portfolio.vercel.app)

<div align="center">

<img src="https://turfnest-client.vercel.app/turfnest-logo.webp" alt="TurfNest logo" width="120" />

**TurfNest — Book. Play. Repeat.** 🏟️

</div>
