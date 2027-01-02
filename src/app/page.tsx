import { HardwareSequence } from "@/components/chapters/HardwareSequence";
import { HomeAtelierChapter } from "@/components/chapters/HomeAtelierChapter";
import { ShowroomRunway } from "@/components/chapters/ShowroomRunway";
import { StageHero } from "@/components/chapters/StageHero";
import { HashScrollSync } from "@/components/engine/HashScrollSync";
import { ChapterRail } from "@/components/layout/ChapterRail";
import { FloatingPillHeader } from "@/components/layout/FloatingPillHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ProductShowcase } from "@/components/sections/ProductShowcase";
import { StorefrontProvider } from "@/components/storefront/StorefrontProvider";
import { getStorefrontProducts } from "@/lib/commerce/storefront";

export const dynamic = "force-dynamic";

export default function Home() {
  const currentYear = new Date().getFullYear();
  const products = getStorefrontProducts();

  return (
    <StorefrontProvider products={products}>
      <HashScrollSync />
      <FloatingPillHeader />
      <ChapterRail />
      <main id="main-content" className="flex-1">
        <StageHero />
        <HardwareSequence />
        <HomeAtelierChapter />
        <ShowroomRunway />
        <ProductShowcase />
        <AboutSection />
        <ContactSection />
      </main>
      <SiteFooter year={currentYear} />
    </StorefrontProvider>
  );
}
