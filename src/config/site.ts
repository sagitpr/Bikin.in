const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const siteConfig = {
  name: "bikin.in",
  tagline: "Agency Konsultan & Eksekusi Project Digital",
  description:
    "bikin.in adalah agency konsultan dan eksekusi project lintas kategori: Makalah & Dokumen, Web Development, UI/UX Design, dan IoT Project.",
  url: rawSiteUrl ? rawSiteUrl.replace(/\/+$/, "") : "https://bikin-in.my.id",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "6281909333889",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "bikinin.agency@gmail.com",
  instagramUrl: "https://instagram.com/bikin.in",
  tiktokUrl: "https://tiktok.com/@bikin.in",
  // Isi tautan resmi media sosial (Instagram, LinkedIn, X, dll.) saat sudah tersedia
  sameAs: [] as string[],
  navLinks: [{ label: "Contact", href: "/order" }],
} as const;
