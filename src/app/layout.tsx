import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vapor — X.com Video Downloader | Free HD Downloads, No Login",
    template: "%s · Vapor",
  },
  description:
    "Paste any public X.com (Twitter) post link and save its video in seconds. Highest available quality, anonymous, free — no account, no API keys, no fuss. For content you own or have permission to download.",
  keywords: [
    "x.com video downloader",
    "twitter video downloader",
    "download twitter video",
    "download x video",
    "twitter mp4 download",
    "x video download hd",
  ],
  applicationName: "Vapor",
  authors: [{ name: "Vapor" }],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Vapor",
    title: "Vapor — X.com Video Downloader",
    description:
      "Paste a public X post link, pick a quality, done. Free, anonymous, crystal-clear MP4s — no signup required.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vapor — X.com Video Downloader",
    description:
      "Paste a public X post link, pick a quality, done. Free, anonymous, crystal-clear MP4s.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#04060c",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="bg-abyss text-slate-100 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
