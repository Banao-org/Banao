import { CustomCursor } from "@/components/reactbits/CustomCursor";
import { SectionErrorBoundary } from "@/components/SectionErrorBoundary";
import { IntroSplash } from "@/components/sections/IntroSplash";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { IntroSection } from "@/components/sections/IntroSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { MovingStrip } from "@/components/sections/MovingStrip";
import { WorkSection } from "@/components/sections/WorkSection";
import { WhyBanaoSection } from "@/components/sections/WhyBanaoSection";
import { HowWeWorkSection } from "@/components/sections/HowWeWorkSection";
import { ContactSection } from "@/components/sections/ContactSection";

export default function Home() {
  return (
    <>
      <IntroSplash />
      <CustomCursor />
      <Navbar />
      <main>
        <SectionErrorBoundary>
          <HeroSection />
        </SectionErrorBoundary>
        <SectionErrorBoundary>
          <IntroSection />
        </SectionErrorBoundary>
        <SectionErrorBoundary>
          <ServicesSection />
        </SectionErrorBoundary>
        <MovingStrip />
        <SectionErrorBoundary>
          <WorkSection />
        </SectionErrorBoundary>
        <SectionErrorBoundary>
          <WhyBanaoSection />
        </SectionErrorBoundary>
        <SectionErrorBoundary>
          <HowWeWorkSection />
        </SectionErrorBoundary>
        <SectionErrorBoundary>
          <ContactSection />
        </SectionErrorBoundary>
      </main>
    </>
  );
}
