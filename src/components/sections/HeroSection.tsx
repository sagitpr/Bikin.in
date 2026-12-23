import Link from "next/link";
import { siteConfig } from "@/config/site";
import { services } from "@/data/services";
import { createWhatsAppUrl } from "@/lib/utils";
import { HeroBackground } from "@/components/sections/HeroBackground";
import { HeroCtaButtons } from "@/components/sections/HeroCtaButtons";
import TechText from "@/components/ui/TechText";
import type { SiteSettings } from "@/lib/site-settings-store";

const highlights = [
  {
    title: "Eksekusi Siap Pakai",
    desc: "Cukup kirim brief & deadline—kami tangani dari nol hingga tuntas.",
  },
  {
    title: "Konsultan Bisnis & Tech",
    desc: "Solusi strategis untuk digitalisasi, data, aplikasi, dan riset bisnis.",
  },
  {
    title: "Privasi & Garansi Revisi",
    desc: "Data proyek dan dokumen dijaga rahasia dengan sesi revisi terjamin.",
  },
];

interface HeroSectionProps {
  settings?: SiteSettings;
}

export function HeroSection({ settings }: HeroSectionProps) {
  const waNumber = settings?.whatsappNumber || siteConfig.whatsappNumber;
  const heroTitle =
    settings?.heroTitle ||
    "Solusi Eksekusi Tugas & Proyek\nBisnis Bersama Konsultan Ahli";
  const heroSubtitle =
    settings?.heroSubtitle ||
    "Butuh bantuan eksekusi tugas mendesak atau mitra konsultan untuk kebutuhan bisnis Anda? Tim bikin.in siap mengerjakan mulai dari dokumen, web & mobile apps, AI/Data Science, hingga IoT—rapi, rahasia terjaga, dan tepat deadline.";

  const waUrl = createWhatsAppUrl(
    waNumber,
    "Halo bikin.in, saya ingin konsultasi terkait pengerjaan tugas / kebutuhan proyek bisnis."
  );

  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden py-8 sm:py-12">
      <HeroBackground />
      <div
        aria-hidden="true"
        className="hero-bg-overlay absolute inset-0 theme-transition"
      />
      <div
        aria-hidden="true"
        className="hero-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 h-24 theme-transition"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4">
        <div className="max-w-2xl">
          {settings?.promoBannerEnabled && settings.promoBannerText ? (
            <div
              className="animate-welcome mb-3 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold backdrop-blur-md"
              style={{
                backgroundColor: "var(--surface-glass)",
                borderColor: "var(--surface-border)",
                color: "var(--text-primary)",
              }}
            >
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: "var(--accent-trace)" }}
              />
              <span>{settings.promoBannerText}</span>
            </div>
          ) : null}
          <h1 className="sr-only">
            {heroTitle.replace(/\n/g, " ")}
          </h1>
          <div
            className="animate-welcome h-[84px] sm:h-[124px] w-full"
            style={{ color: "var(--text-primary)", animationDelay: "0ms" }}
          >
            <TechText
              text={heroTitle}
              fontWeight={800}
              fontSize={44}
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={15}
              intro="none"
              introDuration={2}
              clickKick
              guides={false}
              fontFamily=""
              letterSpacing={-0.04}
              accentColor="currentColor"
              reach={200}
              softness={0.7}
              lineStyle="dashed"
              strokeWidth={1.5}
              speed={1}
              bounce={0.4}
              selection
              labels
              color="currentColor"
              align="left"
              draggable
              sweep
            />
          </div>

          <p
            className="animate-welcome mt-2 max-w-xl text-base leading-relaxed sm:text-lg"
            style={{ color: "var(--text-secondary)", animationDelay: "90ms" }}
          >
            {heroSubtitle}
          </p>

          <div
            className="animate-welcome mt-5 grid gap-3 sm:grid-cols-3"
            style={{ animationDelay: "180ms" }}
          >
            {highlights.map((item) => (
              <div
                key={item.title}
                className="glass-card rounded-xl p-3.5 theme-transition"
              >
                <p
                  className="text-xs font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {item.title}
                </p>
                <p
                  className="mt-1 text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div
            className="animate-welcome mt-4 flex flex-wrap gap-2"
            style={{ animationDelay: "270ms" }}
          >
            {services.map((service) => (
              <Link
                key={service.slug}
                href={`/layanan/${service.slug}`}
                className="glass-card btn-press rounded-full px-3.5 py-1.5 text-xs font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                {service.title}
              </Link>
            ))}
          </div>

          <HeroCtaButtons waUrl={waUrl} />
        </div>
      </div>
    </section>
  );
}
