import type { PricingTier } from "@/types/service";

export const pricingTiers: PricingTier[] = [
  {
    id: "reguler",
    name: "Paket Reguler",
    subtitle: "Cocok untuk deadline santai (3-5 hari)",
    priceLabel: "Mulai Rp75.000",
    features: [
      "Pengerjaan sesuai brief",
      "Gratis revisi minor 2x",
      "Laporan progres berkala",
    ],
  },
  {
    id: "express",
    name: "Paket Express",
    subtitle: "Prioritas pengerjaan cepat (24-48 jam)",
    priceLabel: "Mulai Rp150.000",
    highlighted: true,
    features: [
      "Prioritas antrean utama",
      "Gratis revisi minor 3x",
      "Konsultasi hasil via chat",
    ],
  },
  {
    id: "konsultasi",
    name: "Sesi Konsultasi",
    subtitle: "Bimbingan 1-on-1 dengan konsultan",
    priceLabel: "Rp100.000 / sesi",
    features: [
      "Durasi 60 menit (Meet/Zoom)",
      "Review dokumen atau kode",
      "Rangkuman action plan",
    ],
  },
];
