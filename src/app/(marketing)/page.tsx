import { AppleNavbar } from "@/components/AppleNavbar";
import { BentoFeatures } from "@/components/BentoFeatures";
import { DownloadsHub } from "@/components/DownloadsHub";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { InteractiveManual } from "@/components/InteractiveManual";
import { InteractiveTransformation } from "@/components/InteractiveTransformation";
import { PricingSection } from "@/components/PricingSection";
import { ScrollRevealObserver } from "@/components/ScrollRevealObserver";

export default function DuyNoteLandingPage() {
  return (
    <>
      <ScrollRevealObserver />
      <AppleNavbar />
      <main className="flex-1">
        <HeroSection />
        <BentoFeatures />
        <InteractiveTransformation />
        <InteractiveManual />
        <PricingSection />
        <DownloadsHub />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
