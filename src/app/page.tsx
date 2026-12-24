import type { Metadata } from "next";
import { HeroSection } from "@/components/sections/HeroSection";
import { WhyUsSection } from "@/components/sections/WhyUsSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { PortfolioShowcaseSection } from "@/components/sections/PortfolioShowcaseSection";
import { PricingSection } from "@/components/sections/PricingSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildHomePageJsonLd,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo";
import { getPortfolioProjects } from "@/lib/portfolio-store";
import { getPricingTiers } from "@/lib/pricing-store";
import { getSiteSettings } from "@/lib/site-settings-store";
import { siteConfig } from "@/config/site";
import { SmoothReveal } from "@/components/ui/SmoothReveal";
import { ServiceLiveChat } from "@/components/chat/ServiceLiveChat";

export const dynamic = "force-dynamic";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: `${siteConfig.name} — ${siteConfig.tagline}`,
  },
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: siteConfig.url,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
};

export default async function HomePage() {
  const [projects, tiers, settings] = await Promise.all([
    getPortfolioProjects(),
    getPricingTiers(),
    getSiteSettings(),
  ]);

  return (
    <>
      <JsonLd data={buildOrganizationJsonLd()} />
      <JsonLd data={buildWebSiteJsonLd()} />
      <JsonLd data={buildHomePageJsonLd()} />
      <HeroSection settings={settings} />
      {settings.sections.showWhyUs ? (
        <SmoothReveal>
          <WhyUsSection />
        </SmoothReveal>
      ) : null}
      {settings.sections.showServices ? <ServicesSection /> : null}
      {settings.sections.showPortfolio ? (
        <SmoothReveal>
          <PortfolioShowcaseSection projects={projects} />
        </SmoothReveal>
      ) : null}
      {settings.sections.showPricing ? (
        <SmoothReveal>
          <PricingSection tiers={tiers} />
        </SmoothReveal>
      ) : null}
      {settings.sections.showFaq ? (
        <SmoothReveal>
          <FaqSection />
        </SmoothReveal>
      ) : null}
      <ServiceLiveChat />
    </>
  );
}
