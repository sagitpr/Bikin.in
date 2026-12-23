import { promises as fs } from "node:fs";
import path from "node:path";
import {
  portfolioProjects,
  type PortfolioProjectItem,
} from "@/data/portfolio";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio-projects.json");
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 menit cache di RAM

let memoryCache: { data: PortfolioProjectItem[]; expiresAt: number } | null = null;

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
  const projects = await getPortfolioProjects();
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const newItem: PortfolioProjectItem = {
    ...input,
    id: `${slugBase || "project"}-${Date.now().toString(36)}`,
  };
  const updated = [newItem, ...projects];
  await savePortfolioProjects(updated);
  return newItem;
}

export async function deletePortfolioProject(id: string): Promise<boolean> {
  const projects = await getPortfolioProjects();
  const filtered = projects.filter((item) => item.id !== id);
  if (filtered.length === projects.length) {
    return false;
  }
  await savePortfolioProjects(filtered);
  return true;
}
