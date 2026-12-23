import { promises as fs } from "node:fs";
import path from "node:path";
import { siteConfig } from "@/config/site";
import { isSupabaseEnabled, supabaseRest } from "@/lib/supabase-rest";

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
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 menit RAM cache

let memoryCache: { data: SiteSettings; expiresAt: number } | null = null;

function mergeSettings(parsed: Partial<SiteSettings>): SiteSettings {
  return {
    ...defaultSiteSettings,
    ...parsed,
    sections: {
      ...defaultSiteSettings.sections,
      ...(parsed.sections ?? {}),
    },
  };
}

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
  const now = Date.now();
  if (memoryCache && memoryCache.expiresAt > now) {
    return memoryCache.data;
  }

  if (isSupabaseEnabled()) {
    const res = await supabaseRest<Array<{ id: string; payload: Partial<SiteSettings> }>>(
      "site_settings?id=eq.default&select=id,payload"
    );
    if (res.ok && Array.isArray(res.data)) {
      if (res.data.length > 0 && res.data[0].payload) {
        const merged = mergeSettings(res.data[0].payload);
        memoryCache = { data: merged, expiresAt: now + CACHE_TTL_MS };
        return merged;
      }
      memoryCache = { data: defaultSiteSettings, expiresAt: now + CACHE_TTL_MS };
      return defaultSiteSettings;
    }
  }

  try {
    await ensureSettingsFile();
    const raw = await fs.readFile(SETTINGS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    const merged = mergeSettings(parsed);
    memoryCache = { data: merged, expiresAt: now + CACHE_TTL_MS };
    return merged;
  } catch {
    return defaultSiteSettings;
  }
}

export async function saveSiteSettings(
  next: SiteSettings
): Promise<SiteSettings> {
  const merged = mergeSettings(next);

  if (isSupabaseEnabled()) {
    const res = await supabaseRest("site_settings?on_conflict=id", {
      method: "POST",
      prefer: "resolution=merge-duplicates",
      body: {
        id: "default",
        payload: merged,
        updated_at: new Date().toISOString(),
      },
    });
    if (res.ok) {
      memoryCache = { data: merged, expiresAt: Date.now() + CACHE_TTL_MS };
      return merged;
    }
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(SETTINGS_FILE, JSON.stringify(merged, null, 2), "utf-8");
  memoryCache = { data: merged, expiresAt: Date.now() + CACHE_TTL_MS };
  return merged;
}
