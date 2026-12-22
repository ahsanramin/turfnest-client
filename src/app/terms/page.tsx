import type { Metadata } from "next";
import { PageHero, Prose } from "@/components/StaticPage";
export const metadata: Metadata = { title: "Terms of Service" };
export default function TermsPage() {
  return <><PageHero eyebrow="Legal" title={<>Terms of <span className="grad-text">service</span></>} sub="The rules of the nest — fair for players, owners and the platform." />
  <section className="mx-auto max-w-7xl px-4 sm:px-6"><Prose sections={[
    { h: "Accounts & roles", p: ["Register as a Player or a Turf Owner with accurate details. Admin accounts are created by the platform only. Blocked accounts lose access to private features immediately."] },
    { h: "Bookings & payments", p: ["A booking is confirmed only after the server verifies your Stripe sandbox payment and, where required, the owner approves the request. Unpaid holds expire and release the slot. Prices are shown per hour in Bangladeshi Taka (৳)."] },
    { h: "Cancellations", p: ["Players may cancel from their dashboard before the slot starts, subject to the turf's stated policy. Owners who reject a paid request trigger a refund review by the admin."] },
    { h: "Owner responsibilities", p: ["Owners must list real grounds with accurate photos, facilities and rules, honour confirmed bookings, and never accept a second team for a booked slot. Listings require admin approval before going live."] },
    { h: "Fair play", p: ["Abuse, fake reviews, payment fraud or attempts to bypass slot protection may result in suspension. TurfNest may update these terms; continued use means acceptance."] },
  ]} /></section></>;
}
