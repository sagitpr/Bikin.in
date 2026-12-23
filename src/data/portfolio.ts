export interface PortfolioProjectItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  image: string;
  imageScale?: number;
  alt: string;
}

// Data awal showcase proyek; nantinya akan diisi dinamis dari CMS / Dashboard Admin
export const portfolioProjects: PortfolioProjectItem[] = [
  {
    id: "web-platform",
    title: "Web Platform",
    image: "/images/projects/web-platform.svg",
    category: "Web Development & Sistem Bisnis",
    summary:
      "Pengembangan website profil perusahaan, dashboard operasional, dan web app custom yang responsif dan siap pakai.",
    imageScale: 1.08,
    alt: "Ilustrasi antarmuka Web Platform & Dashboard Bisnis",
  },
  {
    id: "mobile-apps",
    title: "Mobile Apps",
    image: "/images/projects/mobile-app.svg",
    category: "Android & iOS (Flutter / React Native)",
    summary:
      "Aplikasi mobile lintas platform dengan alur UI/UX modern, terintegrasi penuh dengan REST API dan sistem backend.",
    imageScale: 1.06,
    alt: "Ilustrasi aplikasi Mobile Android dan iOS",
  },
  {
    id: "ai-data",
    title: "AI & Data",
    image: "/images/projects/ai-analytics.svg",
    category: "Machine Learning & Data Science",
    summary:
      "Pemodelan prediksi, klasifikasi, pengolahan dataset, serta visualisasi dashboard analitik untuk kebutuhan riset dan bisnis.",
    imageScale: 1.08,
    alt: "Ilustrasi analitik Data Science dan Machine Learning",
  },
  {
    id: "iot-system",
    title: "IoT System",
    image: "/images/projects/iot-hardware.svg",
    category: "Hardware, Sensor & Mikrokontroler",
    summary:
      "Perancangan prototipe ESP32/Arduino, integrasi sensor, serta komunikasi data untuk proyek teknik dan otomasi.",
    imageScale: 1.08,
    alt: "Ilustrasi modul mikrokontroler dan sistem IoT",
  },
];
