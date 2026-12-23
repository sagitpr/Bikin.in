import { promises as fs } from "node:fs";
import path from "node:path";
import { siteConfig } from "@/config/site";

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  promoBannerEnabled: boolean;
  promoBannerText: string;
  whatsappNumber: string;
  email: string;
  instagramUrl: string;
  tiktokUrl: string;
  sections: {
    showWhyUs: boolean;
    showServices: boolean;
    showPortfolio: boolean;
    showPricing: boolean;
    showFaq: boolean;
  };
}

export const defaultSiteSettings: SiteSettings = {
  heroTitle: "Solusi Eksekusi Tugas & Proyek\nBisnis Bersama Konsultan Ahli",
  heroSubtitle:
    "Butuh bantuan eksekusi tugas mendesak atau mitra konsultan untuk kebutuhan bisnis Anda? Tim bikin.in siap mengerjakan mulai dari dokumen, web & mobile apps, AI/Data Science, hingga IoT—rapi, rahasia terjaga, dan tepat deadline.",
  promoBannerEnabled: false,
  promoBannerText:
    "Promo Spesial: Konsultasi brief gratis & diskon pengerjaan paket tertentu!",
  whatsappNumber: siteConfig.whatsappNumber,
  email: siteConfig.email,
  instagramUrl: siteConfig.instagramUrl,
  tiktokUrl: siteConfig.tiktokUrl,
  sections: {
    showWhyUs: true,
    showServices: true,
    showPortfolio: true,
    showPricing: true,
    showFaq: true,
  },
};

const DATA_DIR = path.join(process.cwd(), "data");
const SETTINGS_FILE = path.join(DATA_DIR, "site-settings.json");

async function ensureSettingsFile(): Promise<void> {
  try {
    await fs.access(SETTINGS_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      SETTINGS_FILE,
      JSON.stringify(defaultSiteSettings, null, 2),
      "utf-8"
    );
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    await ensureSettingsFile();
    const raw = await fs.readFile(SETTINGS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return {
      ...defaultSiteSettings,
      ...parsed,
      sections: {
        ...defaultSiteSettings.sections,
        ...(parsed.sections ?? {}),
      },
    };
  } catch {
    return defaultSiteSettings;
  }
}

export async function saveSiteSettings(
  next: SiteSettings
): Promise<SiteSettings> {
  const merged: SiteSettings = {
    ...defaultSiteSettings,
    ...next,
    sections: {
      ...defaultSiteSettings.sections,
      ...(next.sections ?? {}),
    },
  };
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(SETTINGS_FILE, JSON.stringify(merged, null, 2), "utf-8");
  return merged;
}
