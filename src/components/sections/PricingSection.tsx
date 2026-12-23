"use client";

import { pricingTiers } from "@/data/pricing";
import type { PricingTier } from "@/types/service";
import { siteConfig } from "@/config/site";
import { createWhatsAppUrl } from "@/lib/utils";
import { FooterBackground } from "@/components/sections/FooterBackground";
import PixelCard from "@/components/ui/PixelCard";
import { useTheme } from "@/components/providers/ThemeProvider";

interface PricingSectionProps {
  tiers?: PricingTier[];
}

export function PricingSection({
  tiers = pricingTiers,
}: PricingSectionProps) {
  const { theme } = useTheme();
  const isWhite = theme === "white";

  return (
    <section className="relative overflow-hidden py-14 sm:py-24">
      <FooterBackground />
      <div
        aria-hidden="true"
        className="footer-top-fade pointer-events-none absolute inset-x-0 top-0 h-24 theme-transition"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4">
        <div className="text-center">
          <h2
            className="text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            Pilihan Paket Layanan
          </h2>
          <p className="mt-2" style={{ color: "var(--text-secondary)" }}>
            Transparan, fleksibel, dan disesuaikan dengan tingkat kesulitan brief.
          </p>
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
          {tiers.map((tier, idx) => {
            const waUrl = createWhatsAppUrl(
              siteConfig.whatsappNumber,
              `Halo bikin.in, saya tertarik dengan ${tier.name} (${tier.priceLabel}).`
            );

            return (
              <PixelCard
                key={tier.id}
                variant={tier.highlighted ? "blue" : "default"}
                theme={isWhite ? "light" : "dark"}
                colors={
                  isWhite
                    ? ["#0a56b8", "#1d4ed8", "#3b82f6"]
                    : ["#ffffff", "#e0f2fe", "#93c5fd"]
                }
                glowColor={isWhite ? "#0a56b8" : "#bae6fd"}
                shape="square"
                origin="center"
                gap={6}
                pixelSize={2.5}
                speed={35}
                revealDuration={550}
                spotlight={0.52}
                glow={tier.highlighted ? 0.7 : 0.5}
                opacity={isWhite ? 0.5 : 0.55}
                fade={0.42}
                trigger="hover"
                radius={18}
                clickPulse
                intro
                introDelay={idx * 120}
                className={`!w-full !h-full !block glass-card p-6 theme-transition ${
                  tier.highlighted ? "ring-2 ring-white/40" : ""
                }`}
                style={{
                  background: "var(--surface-glass)",
                  border: "1px solid var(--surface-border)",
                }}
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className="text-lg font-semibold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {tier.name}
                      </h3>
                      {tier.discountBadge ? (
                        <span
                          className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                          style={{
                            backgroundColor: "var(--cta-bg)",
                            color: "var(--cta-text)",
                          }}
                        >
                          {tier.discountBadge}
                        </span>
                      ) : null}
                    </div>
                    <p
                      className="mt-1 text-sm"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {tier.subtitle}
                    </p>
                    <div className="mt-4">
                      {tier.originalPriceLabel ? (
                        <p
                          className="text-sm line-through opacity-70"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {tier.originalPriceLabel}
                        </p>
                      ) : null}
                      <p
                        className="text-2xl font-bold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {tier.priceLabel}
                      </p>
                    </div>
                    <ul
                      className="mt-6 space-y-2 text-sm"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {tier.features.map((feature) => (
                        <li key={feature}>• {feature}</li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press mt-6 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold"
                    style={{
                      backgroundColor: tier.highlighted
                        ? "var(--cta-bg)"
                        : "var(--surface-glass)",
                      color: tier.highlighted
                        ? "var(--cta-text)"
                        : "var(--text-primary)",
                      border: tier.highlighted
                        ? "none"
                        : "1px solid var(--surface-border)",
                    }}
                  >
                    Konsultasi {tier.name}
                  </a>
                </div>
              </PixelCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
