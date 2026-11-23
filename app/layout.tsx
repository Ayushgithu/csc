import type { Metadata } from "next";
import { Public_Sans, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { LanguageProvider } from "@/lib/site/i18n";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import { WhatsAppButton, BackToTop } from "@/components/site/Floating";
import MobileBottomNav from "@/components/site/MobileBottomNav";

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const notoDeva = Noto_Sans_Devanagari({
  variable: "--font-noto-deva",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Rajpoot CSC & Digital Seva Kendra",
  description:
    "Rajpoot CSC & Digital Seva Kendra is a local Common Service Centre providing Aadhaar, PAN, banking, bill payments and other government services. Open all days, 9 AM to 6 PM.",
  // icon.png, apple-icon.png, favicon.ico, opengraph-image.png and twitter-image.png
  // in this folder are picked up automatically.
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Rajpoot CSC",
    title: "Rajpoot CSC & Digital Seva Kendra",
    description: "Aadhaar, PAN, bill payments and government services at your local Common Service Centre.",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "CSC logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rajpoot CSC & Digital Seva Kendra",
    description: "Aadhaar, PAN, bill payments and government services at your local Common Service Centre.",
    images: ["/twitter-image.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${publicSans.variable} ${notoDeva.variable} site-body bg-white text-slate-900 antialiased selection:bg-[color:var(--brand)] selection:text-white`}>
        <LanguageProvider>
          <NextTopLoader color="#0077b6" />
          <Navbar />
          {children}
          <Footer />
          <WhatsAppButton />
          <BackToTop />
          <MobileBottomNav />
        </LanguageProvider>
      </body>
    </html>
  );
}
