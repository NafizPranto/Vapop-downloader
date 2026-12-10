import Navbar from "@/components/navbar";
import Hero from "@/components/hero";
import Ticker from "@/components/ticker";
import HowItWorks from "@/components/how-it-works";
import RecentDownloads from "@/components/recent-downloads";
import Features from "@/components/features";
import Faq from "@/components/faq";
import Footer from "@/components/footer";
import Toaster from "@/components/toaster";
import ThreeBackground from "@/components/three-background";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Vapor — X.com Video Downloader",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Resolve any public X.com (Twitter) post link and download the original MP4 in every quality the post offers. Free, anonymous, no account required.",
};

export default function HomePage() {
  return (
    <>
      {/* ambient 3D layer — sits behind everything, below the fixed nav */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <ThreeBackground />
      </div>

      <a
        href="#download"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:border focus:border-cyan-300/40 focus:bg-[#0b1120] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cyan-200"
      >
        Skip to the downloader
      </a>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <Ticker />
          <HowItWorks />
          <RecentDownloads />
          <Features />
          <Faq />
        </main>
        <Footer />
      </div>

      <Toaster />
    </>
  );
}
