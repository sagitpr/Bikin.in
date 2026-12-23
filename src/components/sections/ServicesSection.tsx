import { services } from "@/data/services";
import CurvedLoop from "@/components/ui/CurvedLoop";
import { ServicesBackground } from "@/components/sections/ServicesBackground";
import { ServicesGrid } from "@/components/sections/ServicesGrid";

export function ServicesSection() {
  return (
    <section className="relative overflow-hidden py-12 sm:py-16">
      <ServicesBackground />
      <div className="relative z-10 mb-6 opacity-90">
        <CurvedLoop
          marqueeText="Makalah & Dokumen • Web Development • UI/UX Design • Mobile Apps • Machine Learning • Data Science • IoT Project • Konsultasi Bisnis"
          shape="wave"
          speed={1.4}
          curveAmount={160}
          direction="left"
          fontSize={52}
          fontWeight={700}
          letterSpacing={1}
          separator="•"
          outline={false}
          scrollBoost={0.6}
          edgeFade={0.2}
          interactive
          pauseOnHover
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4">
        <div className="text-center">
          <h2
            className="text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            Katalog Layanan &amp; Konsultasi
          </h2>
          <p className="mt-2" style={{ color: "var(--text-secondary)" }}>
            Dari pengerjaan tugas mendesak hingga solusi teknologi &amp; AI untuk kebutuhan bisnis Anda.
          </p>
        </div>

        <ServicesGrid services={services} />
      </div>
    </section>
  );
}
