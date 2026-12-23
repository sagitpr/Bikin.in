import { promises as fs } from "node:fs";
import path from "node:path";
import {
  portfolioProjects,
  type PortfolioProjectItem,
} from "@/data/portfolio";
import { isSupabaseEnabled, supabaseRest } from "@/lib/supabase-rest";

interface SupabasePortfolioRow {
  id: string;
  title: string;
  category: string;
  summary: string;
  image: string;
  image_scale: number | null;
  alt: string;
  sort_order: number;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio-projects.json");
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 menit cache di RAM

let memoryCache: { data: PortfolioProjectItem[]; expiresAt: number } | null = null;

function mapRow(row: SupabasePortfolioRow): PortfolioProjectItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    summary: row.summary,
    image: row.image,
    imageScale: row.image_scale ?? 1.08,
    alt: row.alt,
  };
}

async function ensureDataFile(): Promise<void> {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      DATA_FILE,
      JSON.stringify(portfolioProjects, null, 2),
      "utf-8"
    );
  }
}

export async function getPortfolioProjects(): Promise<PortfolioProjectItem[]> {
  const now = Date.now();
  if (memoryCache && memoryCache.expiresAt > now) {
    return memoryCache.data;
  }

  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabasePortfolioRow[]>(
      "portfolio_projects?select=*&order=sort_order.asc,created_at.desc"
    );
    if (res.ok && Array.isArray(res.data)) {
      if (res.data.length === 0) {
        // Seed default portfolio rows on first run
        const seedRows = portfolioProjects.map((item, idx) => ({
          id: item.id,
          title: item.title,
          category: item.category,
          summary: item.summary,
          image: item.image,
          image_scale: item.imageScale ?? 1.08,
          alt: item.alt,
          sort_order: idx,
        }));
        await supabaseRest("portfolio_projects", {
          method: "POST",
          prefer: "resolution=ignore-duplicates",
          body: seedRows,
        });
        memoryCache = { data: portfolioProjects, expiresAt: now + CACHE_TTL_MS };
        return portfolioProjects;
      }
      const mapped = res.data.map(mapRow);
      memoryCache = { data: mapped, expiresAt: now + CACHE_TTL_MS };
      return mapped;
    }
  }

  try {
    await ensureDataFile();
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    const data = Array.isArray(parsed)
      ? (parsed as PortfolioProjectItem[])
      : portfolioProjects;
    memoryCache = { data, expiresAt: now + CACHE_TTL_MS };
    return data;
  } catch {
    return portfolioProjects;
  }
}

export async function savePortfolioProjects(
  projects: PortfolioProjectItem[]
): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(projects, null, 2), "utf-8");
  memoryCache = { data: projects, expiresAt: Date.now() + CACHE_TTL_MS };
}

export async function addPortfolioProject(
  input: Omit<PortfolioProjectItem, "id">
): Promise<PortfolioProjectItem> {
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const newItem: PortfolioProjectItem = {
    ...input,
    id: `${slugBase || "project"}-${Date.now().toString(36)}`,
  };

  if (isSupabaseEnabled()) {
    const res = await supabaseRest("portfolio_projects", {
      method: "POST",
      body: {
        id: newItem.id,
        title: newItem.title,
        category: newItem.category,
        summary: newItem.summary,
        image: newItem.image,
        image_scale: newItem.imageScale ?? 1.08,
        alt: newItem.alt,
        sort_order: 0,
      },
    });
    if (res.ok) {
      memoryCache = null;
      return newItem;
    }
  }

  const projects = await getPortfolioProjects();
  const updated = [newItem, ...projects];
  await savePortfolioProjects(updated);
  return newItem;
}

export async function deletePortfolioProject(id: string): Promise<boolean> {
  if (isSupabaseEnabled()) {
    const res = await supabaseRest<SupabasePortfolioRow[]>(
      `portfolio_projects?id=eq.${encodeURIComponent(id)}`,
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

  const projects = await getPortfolioProjects();
  const filtered = projects.filter((item) => item.id !== id);
  if (filtered.length === projects.length) {
    return false;
  }
  await savePortfolioProjects(filtered);
  return true;
}

export async function updatePortfolioProject(
  id: string,
  patch: Partial<Omit<PortfolioProjectItem, "id">>
): Promise<PortfolioProjectItem | null> {
  if (isSupabaseEnabled()) {
    const payload: Record<string, unknown> = {};
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.category !== undefined) payload.category = patch.category;
    if (patch.summary !== undefined) payload.summary = patch.summary;
    if (patch.image !== undefined) payload.image = patch.image;
    if (patch.alt !== undefined) payload.alt = patch.alt;
    if (patch.imageScale !== undefined) payload.image_scale = patch.imageScale;

    const res = await supabaseRest<SupabasePortfolioRow[]>(
      `portfolio_projects?id=eq.${encodeURIComponent(id)}`,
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

  const projects = await getPortfolioProjects();
  const index = projects.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const updated: PortfolioProjectItem = {
    ...projects[index],
    ...patch,
    id,
  };
  projects[index] = updated;
  await savePortfolioProjects(projects);
  return updated;
}
