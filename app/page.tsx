import Hero from "@/components/site/Hero";
import Contact from "@/components/site/Contact";
import { About, Documents, Faq, HowItWorks, PortalTeaser, Services, Stats, ToolCta, ToolsSection } from "@/components/site/Sections";

export default function Page() {
  return (
    <main>
      <Hero />
      <Stats />
      <Services />
      <Documents />
      <PortalTeaser />
      <ToolsSection />
      <HowItWorks />
      <About />
      <ToolCta />
      <Faq />
      <Contact />
    </main>
  );
}
