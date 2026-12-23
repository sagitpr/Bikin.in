import type { Metadata } from "next";
import { PricingSection } from "@/components/sections/PricingSection";
import { getPricingTiers } from "@/lib/pricing-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daftar Harga",
  description: "Informasi paket layanan pengerjaan project dan konsultasi di bikin.in.",
  alternates: {
    canonical: "/harga",
  },
};

export default async function HargaPage() {
  const tiers = await getPricingTiers();

  return (
    <div className="py-12">
      <div className="mx-auto max-w-6xl px-4 text-center">
        <h1
          className="text-3xl font-bold tracking-tight sm:text-4xl"
          style={{ color: "var(--text-primary)" }}
        >
          Paket &amp; Estimasi Harga Layanan
        </h1>
        <p
          className="mx-auto mt-3 max-w-2xl"
          style={{ color: "var(--text-secondary)" }}
        >
          Penawaran disesuaikan dengan kompleksitas brief, kategori layanan, dan tenggat waktu.
        </p>
      </div>
      <PricingSection tiers={tiers} />
    </div>
  );
}
