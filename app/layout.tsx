import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { socialCard } from "../lib/social-card";

// The font variable sits on <html>: the App shell tokens live on :root and read it from there.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const SOCIAL_CARD = socialCard("https://journal.bookchaowalit.com");

export const metadata: Metadata = {
  title: "Journal | Bookchaowalit",
  description: "A personal journal of moods, work, and the things that become clear after writing them down.",
  openGraph: { type: "website", url: "/", title: "Journal | Bookchaowalit", description: "A personal journal of moods, work, and the things that become clear after writing them down.", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  metadataBase: new URL("https://journal.bookchaowalit.com"),
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={geistSans.variable}><body>{children}</body></html>;
}
