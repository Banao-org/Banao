import { CustomCursor } from "@/components/reactbits/CustomCursor";
import { IntroSplash } from "@/components/sections/IntroSplash";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { IntroSection } from "@/components/sections/IntroSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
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
        <HeroSection />
        <IntroSection />
        <ServicesSection />
        <WhyBanaoSection />
        <HowWeWorkSection />
        <ContactSection />
      </main>
    </>
  );
}
