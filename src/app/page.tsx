import { AboutStats } from "@/components/sections/about-stats";
import { CargoBay } from "@/components/sections/cargo-bay";
import { CtaBand } from "@/components/sections/cta-band";
import { Hero } from "@/components/sections/hero";
import { MediaStrip } from "@/components/sections/media-strip";
import { NetworkGlobe } from "@/components/sections/network-globe";
import { ProcessJourney } from "@/components/sections/process-journey";
import { ServicesShowcase } from "@/components/sections/services-showcase";
import { Testimonials } from "@/components/sections/testimonials";
import { Tracking } from "@/components/sections/tracking";
import { WhyUs } from "@/components/sections/why-us";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <ServicesShowcase />
        <ProcessJourney />
        <CargoBay />
        <MediaStrip />
        <NetworkGlobe />
        <AboutStats />
        <WhyUs />
        <Tracking />
        <Testimonials />
        <CtaBand />
      </main>
      <SiteFooter />
    </>
  );
}
