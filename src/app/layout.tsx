import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://turfnest-client.vercel.app"),
  title: { default: "TurfNest — Book. Play. Repeat.", template: "%s · TurfNest" },
  description: "Book turfs and courts in Bangladesh. See free slots, pay online, and manage bookings from player, owner and admin dashboards.",
  keywords: ["turf booking", "futsal", "football turf Dhaka", "box cricket", "court booking", "TurfNest"],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
    shortcut: ["/favicon.ico"],
  },
  openGraph: {
    title: "TurfNest — Book. Play. Repeat.",
    description: "Book floodlit turfs and courts in under a minute.",
    type: "website",
    url: "https://turfnest-client.vercel.app",
    siteName: "TurfNest",
    images: [{ url: "/turfnest-og.jpg", width: 1200, height: 630, alt: "TurfNest logo — Book. Play. Repeat." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TurfNest — Book. Play. Repeat.",
    description: "Book floodlit turfs and courts in under a minute.",
    images: ["/turfnest-og.jpg"],
  },
};
// Runs before paint: restores the persisted theme (default dark, the premium look).
const themeScript = `try{var t=localStorage.getItem('turfnest-theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}`;
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className="dark" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
    <body>
      <AuthProvider>
        <Navbar />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
        <Toaster richColors position="top-center" closeButton />
      </AuthProvider>
    </body>
  </html>;
}
