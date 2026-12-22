import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: { default: "TurfNest — Book. Play. Repeat.", template: "%s · TurfNest" },
  description: "Premium turf and court booking platform for Bangladesh. Real slot availability, secure sandbox payments, and dashboards for players, owners and admins.",
  keywords: ["turf booking", "futsal", "football turf Dhaka", "box cricket", "court booking", "TurfNest"],
  openGraph: { title: "TurfNest — Book. Play. Repeat.", description: "Book floodlit turfs and courts in under a minute.", type: "website" },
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
