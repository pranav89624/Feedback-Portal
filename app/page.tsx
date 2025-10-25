import type { Metadata } from "next";
import { Disclaimer } from "@/components/Disclaimer";
import { Footer } from "@/components/Footer";
import { HomeHeroWithModal } from "@/components/HomeHeroWithModal";
import { InfoSection } from "@/components/InfoSection";
import { siteConfig } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: {
    absolute: siteConfig.name,
  },
  description: siteConfig.tagline,
};

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-slate-950 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(140deg,rgba(59,130,246,0.15)_0%,rgba(14,165,233,0.05)_45%,rgba(79,70,229,0.2)_100%)]"
      />
      <div className="pointer-events-none absolute -left-32 top-24 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-[28rem] w-[28rem] rounded-full bg-purple-600/15 blur-3xl" aria-hidden />

      <div className="relative flex flex-1 flex-col justify-center px-6 py-20 sm:px-12 lg:px-16">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-14">
          <HomeHeroWithModal className="w-full" />
          <InfoSection />
          <Disclaimer />
        </div>
      </div>
      <Footer />
    </main>
  );
}
