import { promises as fs } from "node:fs";
import path from "node:path";
import { pricingTiers } from "@/data/pricing";
import type { PricingTier } from "@/types/service";
import { isSupabaseEnabled, supabaseRest } from "@/lib/supabase-rest";

interface SupabasePricingRow {
  id: string;
  name: string;
  subtitle: string;
  price_label: string;
  original_price_label: string | null;
  discount_badge: string | null;
  features: string[];
  highlighted: boolean;
  sort_order: number;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "pricing-tiers.json");
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 menit cache di RAM

let memoryCache: { data: PricingTier[]; expiresAt: number } | null = null;

function mapRow(row: SupabasePricingRow): PricingTier {
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    priceLabel: row.price_label,
    originalPriceLabel: row.original_price_label ?? undefined,
    discountBadge: row.discount_badge ?? undefined,
    features: Array.isArray(row.features) ? row.features : [],
    highlighted: Boolean(row.highlighted),
  };
}

async function ensurePricingFile(): Promise<void> {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      DATA_FILE,
      JSON.stringify(pricingTiers, null, 2),
      "utf-8"
    );
  }
}

export async function getPricingTiers(): Promise<PricingTier[]> {
  const now = Date.now();
  if (memoryCache && memoryCache.expiresAt > now) {
    return memoryCache.data;
  }

  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabasePricingRow[]>(
      "pricing_tiers?select=*&order=sort_order.asc"
    );
    if (res.ok && Array.isArray(res.data)) {
      if (res.data.length === 0) {
        const seedRows = pricingTiers.map((tier, idx) => ({
          id: tier.id,
          name: tier.name,
          subtitle: tier.subtitle,
          price_label: tier.priceLabel,
          original_price_label: tier.originalPriceLabel ?? null,
          discount_badge: tier.discountBadge ?? null,
          features: tier.features,
          highlighted: Boolean(tier.highlighted),
          sort_order: idx,
        }));
        await supabaseRest("pricing_tiers", {
          method: "POST",
          prefer: "resolution=ignore-duplicates",
          body: seedRows,
        });
        memoryCache = { data: pricingTiers, expiresAt: now + CACHE_TTL_MS };
        return pricingTiers;
      }
      const mapped = res.data.map(mapRow);
      memoryCache = { data: mapped, expiresAt: now + CACHE_TTL_MS };
      return mapped;
    }
  }

  try {
    await ensurePricingFile();
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    const data = Array.isArray(parsed)
      ? (parsed as PricingTier[])
      : pricingTiers;
    memoryCache = { data, expiresAt: now + CACHE_TTL_MS };
    return data;
  } catch {
    return pricingTiers;
  }
}

export async function savePricingTiers(tiers: PricingTier[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(tiers, null, 2), "utf-8");
  memoryCache = { data: tiers, expiresAt: Date.now() + CACHE_TTL_MS };
}

export async function updatePricingTier(
  id: string,
  patch: Partial<Omit<PricingTier, "id">>
): Promise<PricingTier | null> {
  if (isSupabaseEnabled()) {
    const payload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.name !== undefined) payload.name = patch.name;
    if (patch.subtitle !== undefined) payload.subtitle = patch.subtitle;
    if (patch.priceLabel !== undefined) payload.price_label = patch.priceLabel;
    if (patch.originalPriceLabel !== undefined)
      payload.original_price_label = patch.originalPriceLabel || null;
    if (patch.discountBadge !== undefined)
      payload.discount_badge = patch.discountBadge || null;
    if (patch.features !== undefined) payload.features = patch.features;
    if (patch.highlighted !== undefined) payload.highlighted = patch.highlighted;

    const res = await supabaseRest<SupabasePricingRow[]>(
      `pricing_tiers?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        prefer: "return=representation",
        body: payload,
      }
    );
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      memoryCache = null;
      return mapRow(res.data[0]);
    }
    return null;
  }

  const tiers = await getPricingTiers();
  const index = tiers.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const updatedTier: PricingTier = {
    ...tiers[index],
    ...patch,
    id,
  };
  tiers[index] = updatedTier;
  await savePricingTiers(tiers);
  return updatedTier;
}

export async function addPricingTier(
  input: Omit<PricingTier, "id">
): Promise<PricingTier> {
  const slugBase = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const newTier: PricingTier = {
    ...input,
    id: `${slugBase || "paket"}-${Date.now().toString(36)}`,
  };

  if (isSupabaseEnabled()) {
    const res = await supabaseRest("pricing_tiers", {
      method: "POST",
      body: {
        id: newTier.id,
        name: newTier.name,
        subtitle: newTier.subtitle,
        price_label: newTier.priceLabel,
        original_price_label: newTier.originalPriceLabel ?? null,
        discount_badge: newTier.discountBadge ?? null,
        features: newTier.features,
        highlighted: Boolean(newTier.highlighted),
        sort_order: 99,
      },
    });
    if (res.ok) {
      memoryCache = null;
      return newTier;
    }
  }

  const tiers = await getPricingTiers();
  await savePricingTiers([...tiers, newTier]);
  return newTier;
}

export async function deletePricingTier(id: string): Promise<boolean> {
  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabasePricingRow[]>(
      `pricing_tiers?id=eq.${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        prefer: "return=representation",
      }
    );
    if (res.ok) {
      memoryCache = null;
      return Array.isArray(res.data) ? res.data.length > 0 : true;
    }
    return false;
  }

  const tiers = await getPricingTiers();
  const filtered = tiers.filter((item) => item.id !== id);
  if (filtered.length === tiers.length) return false;
  await savePricingTiers(filtered);
  return true;
}
