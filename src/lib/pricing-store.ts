import { promises as fs } from "node:fs";
import path from "node:path";
import { pricingTiers } from "@/data/pricing";
import type { PricingTier } from "@/types/service";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "pricing-tiers.json");
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 menit cache di RAM

let memoryCache: { data: PricingTier[]; expiresAt: number } | null = null;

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
  const tiers = await getPricingTiers();
  const slugBase = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const newTier: PricingTier = {
    ...input,
    id: `${slugBase || "paket"}-${Date.now().toString(36)}`,
  };
  await savePricingTiers([...tiers, newTier]);
  return newTier;
}

export async function deletePricingTier(id: string): Promise<boolean> {
  const tiers = await getPricingTiers();
  const filtered = tiers.filter((item) => item.id !== id);
  if (filtered.length === tiers.length) return false;
  await savePricingTiers(filtered);
  return true;
}
