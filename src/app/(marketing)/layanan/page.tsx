import type { Metadata } from "next";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ServiceLiveChat } from "@/components/chat/ServiceLiveChat";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Katalog Layanan",
  description:
    "Daftar kategori layanan bikin.in: Makalah & Dokumen, Web Development, UI/UX Design, dan IoT Project.",
  alternates: {
    canonical: "/layanan",
  },
  openGraph: {
    url: `${siteConfig.url}/layanan`,
    title: "Katalog Layanan | bikin.in",
    description:
      "Daftar kategori layanan bikin.in: Makalah & Dokumen, Web Development, UI/UX Design, dan IoT Project.",
  },
};

export default function LayananPage() {
  return (
    <div className="py-12">
      <div className="mx-auto max-w-6xl px-4 text-center">
        <h1
          className="text-3xl font-bold tracking-tight sm:text-4xl"
          style={{ color: "var(--text-primary)" }}
        >
          Layanan Konsultasi &amp; Eksekusi Project
        </h1>
        <p
          className="mx-auto mt-3 max-w-2xl"
          style={{ color: "var(--text-secondary)" }}
        >
          Pilih kategori layanan lintas disiplin yang sesuai dengan kebutuhan tugas maupun proyek digital Anda.
        </p>
      </div>
      <ServicesSection />
      <ServiceLiveChat />
    </div>
  );
}
